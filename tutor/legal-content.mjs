export const repositoryUrl = 'https://github.com/pietrodileo/InterSystems-ObjectScript-Specialist-Study-Material';

export const legalLinks = Object.freeze({
  repository: repositoryUrl,
  privacy: `${repositoryUrl}/blob/main/PRIVACY.md`,
  disclaimer: `${repositoryUrl}/blob/main/DISCLAIMER.md`,
  softwareLicence: `${repositoryUrl}/blob/main/LICENSE`,
  materialsLicence: `${repositoryUrl}/blob/main/LICENSE-CONTENT.md`,
  githubPrivacy: 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
  githubPagesData: 'https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection',
  maintainerContact: `${repositoryUrl}/issues`,
});

export const pdfLegalContent = Object.freeze({
  educationalDisclaimer: 'Free educational material for non-commercial use. Modification and non-commercial redistribution are permitted without contractual attribution. Commercial distribution and sale are prohibited. Not affiliated with or endorsed by InterSystems Corporation. Practice questions are not official examination questions. No certification outcome is guaranteed.',
  extendedDisclaimer: 'This independently developed study material is intended solely as a supplementary learning aid. It does not replace official InterSystems documentation, training or practical experience. The content may contain errors, omissions or outdated information. Always consult official resources for authoritative certification information.',
  simulationDisclaimer: 'This report reflects performance on an independently developed practice simulation. It is not an official InterSystems examination result and does not guarantee certification success.',
  simulationUserDataNotice: 'Your answers, performance data and notes in this report are your own and are not licensed by the project.',
  contentLicenceNotice: 'Original educational content is proposed to be licensed for non-commercial use under the Non-Commercial Educational Materials License. The draft terms are pending maintainer approval.',
  nonAffiliationNotice: 'Not affiliated with, endorsed by, sponsored by, authorised by or officially associated with InterSystems Corporation.',
  repositoryUrl,
  contentLicenceUrl: legalLinks.materialsLicence,
  softwareLicenceUrl: legalLinks.softwareLicence,
});
