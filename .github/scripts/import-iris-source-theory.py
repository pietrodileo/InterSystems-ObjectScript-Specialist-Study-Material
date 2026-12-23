"""Rebuild permission-authorized Study theory from archived exam-prep HTML.
Offline, idempotent; leaves Detailed Notes, IDs, quizzes and navigation unchanged.
Run from the repository root. Downloaded snapshots are deliberately separate.
"""
from html.parser import HTMLParser
from pathlib import Path
import hashlib, json, re

PACK = Path('IRIS Development Professional Study Pack')
SOURCE = PACK / 'sources/exam-prep'
BASE = 'https://exam-prep.es/exams/iris-dev/'

class Node:
    def __init__(self, tag='', attrs=()):
        self.tag, self.attrs, self.children = tag, dict(attrs), []
    def find(self, tag=None, cls=None):
        found = []
        for c in self.children:
            if isinstance(c, Node):
                if (tag is None or c.tag == tag) and (cls is None or cls in c.attrs.get('class', '').split()): found.append(c)
                found.extend(c.find(tag, cls))
        return found
    def text(self):
        return ''.join(c.text() if isinstance(c, Node) else c for c in self.children)

class Parser(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.root = Node(); self.stack = [self.root]; self.feed(html)
    def handle_starttag(self, tag, attrs):
        n = Node(tag, attrs); self.stack[-1].children.append(n)
        if tag not in ('area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'): self.stack.append(n)
    def handle_endtag(self, tag):
        for i in range(len(self.stack)-1, 0, -1):
            if self.stack[i].tag == tag:
                self.stack = self.stack[:i]; break
    def handle_data(self, data): self.stack[-1].children.append(data)

def md(n, depth=0):
    if isinstance(n, str):
        # Literal concatenation operands such as _userName_ are not emphasis.
        return re.sub(r'(?<![\w`])(_[A-Za-z]\w*_)(?!\w)', r'`\1`', re.sub(r'\s+', ' ', n))
    if n.tag in ('script','style','button'): return ''
    if n.tag == 'pre': return '\n\n```'+ ('objectscript' if 'objectscript' in str(n.attrs) else '') +'\n'+n.text().strip('\n')+'\n```\n\n'
    if n.tag in ('ul','ol'):
        return '\n\n' + '\n'.join('  '*depth + (str(i)+'. ' if n.tag=='ol' else '- ') + md(c, depth+1).strip() for i,c in enumerate([c for c in n.children if isinstance(c,Node) and c.tag=='li'],1)) + '\n\n'
    if n.tag == 'table':
        rows = [r.find('th') or r.find('td') for r in n.find('tr')]
        rows = [[re.sub(r'\s+', ' ', md(c).strip()).replace('|', '\\|') for c in row] for row in rows]
        if not rows: return ''
        return '\n\n'+'\n'.join('| '+' | '.join(row)+' |' for row in [rows[0],['---']*len(rows[0]),*rows[1:]])+'\n\n'
    s = ''.join(md(c, depth) for c in n.children).strip()
    if n.tag in ('strong','b'): return '**'+s+'**'
    if n.tag in ('em','i'): return '*'+s+'*'
    if n.tag == 'code': return '`'+n.text().strip()+'`'
    if n.tag == 'a': return '['+s+']('+n.attrs.get('href','')+')'
    if n.tag == 'br': return '\n'
    if re.fullmatch('h[1-6]', n.tag): return '\n\n'+'#'*min(6,int(n.tag[1])+1)+' '+s+'\n\n'
    if n.tag in ('p','div','section','blockquote'): return '\n\n'+s+'\n\n'
    return s

def clean(s): return re.sub(r'\n[ \t]*\n(?:[ \t]*\n)+','\n\n',s).strip()

# Source section -> stable existing KSA section; source scope differs from KSA.
SPECIAL = {'T3.2':[1,1], 'T3.4':[1,1,2,3,4], 'T4.3':[1,1,2,3,4], 'T4.4':[1,2,3,3]}

def main():
    inventory = {'date':'2026-12-23','permission':'Maintainer explicitly confirmed in this task that reproduction permission includes Study pages.', 'chapters':{}}
    for path in sorted(SOURCE.glob('knowledge/T*.html')):
        topic=path.stem
        tree=Parser(path.read_text()).root
        source_sections=tree.find('section','knowledge-item')
        target=next(PACK.glob('T*/'+topic+' - */study.md'))
        original=target.read_text()
        blocks=re.split(r'(^## \d+\. .+$)',original,flags=re.M)
        count=(len(blocks)-1)//2
        targets=SPECIAL.get(topic,list(range(1,len(source_sections)+1)))
        entries=[]; additions={}
        for i,(section,dest) in enumerate(zip(source_sections,targets),1):
            title=clean(md(section.find('h2')[0]))
            title=re.sub(r'^#+\s*','',title)
            rendered=[]
            for cls in ('key-points','detailed-notes','references'):
                for n in section.find(cls=cls): rendered.append(clean(md(n)))
            body=clean('\n\n'.join(rendered))
            if topic=='T4.4' and i==4: title += ' (supplementary source topic)'
            url=BASE+'knowledge/'+topic+'.html#section-'+str(i)
            text='#### '+title+'\n\n[Source: exam-prep.es]('+url+') · Reproduced with permission.\n\n'+body
            additions.setdefault(dest,[]).append(text)
            entries.append({'sourceSection':i,'title':title,'targetSection':dest,'url':url,'subheadings':[n.text().strip() for n in section.find('h4')], 'markdown':text})
        assert len(entries)==len(source_sections)==len(targets)
        recaps = tree.find(cls='exam-prep')
        recap = clean('\n\n'.join(md(n) for n in recaps))
        if recap:
            additions.setdefault(max(targets), []).append('#### Source study recap\n\n[Source: exam-prep.es]('+BASE+'knowledge/'+topic+'.html) · Reproduced with permission.\n\n'+recap)
        for dest in range(1, count+1):
            idx=2*dest
            blocks[idx]=re.sub(r'^### Source Theory\n[\s\S]*?(?=^### Detailed Notes$)','',blocks[idx],flags=re.M)
        for dest,texts in additions.items():
            idx=2*dest
            assert dest<=count
            b=blocks[idx]
            assert b.count('### Detailed Notes')==1
            blocks[idx]=b.replace('### Detailed Notes','### Source Theory\n\n'+'\n\n'.join(texts)+'\n\n### Detailed Notes',1)
        target.write_text(''.join(blocks))
        q=SOURCE/(topic+'-quiz.json')
        inventory['chapters'][topic]={'studyFile':str(target),'sourceFile':str(path),'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'sourceSections':entries,'sourceRecap':recap,'ksaSections':count,'quizQuestions':len(json.loads(q.read_text())['quiz']['questions']),'quizUnchangedOnRefetch':json.loads(q.read_text())==json.loads(Path('/tmp/iris-download-quizzes-'+q.name).read_text()) if Path('/tmp/iris-download-quizzes-'+q.name).exists() else None}
    inventory['totals']={'studyPages':len(inventory['chapters']),'sourceSections':sum(len(c['sourceSections']) for c in inventory['chapters'].values()),'ksaSections':sum(c['ksaSections'] for c in inventory['chapters'].values()),'sourceQuestions':sum(c['quizQuestions'] for c in inventory['chapters'].values())}
    (SOURCE/'study-import-manifest.json').write_text(json.dumps(inventory,ensure_ascii=False,indent=2)+'\n')
    print(inventory['totals'])
if __name__=='__main__': main()
