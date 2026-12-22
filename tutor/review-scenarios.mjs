// Each scenario follows the order of its chapter's worked cases in the Study Pack.
// The setup poses the decision; the observations are revealed one at a time.
export const reviewScenarios = {
  'T1.1': [
    {
      title: 'The index global is in an unexpected database',
      setup: 'Two namespaces expose the same index global. A support engineer assumes they share the index data. What would let you verify that?',
      observations: ['The storage definition for index `BME` explicitly names `^EW3K.DuIo.3`.', 'Each namespace has its own global mappings. The storage definition does not show the resolved database for either namespace.'],
    },
    {
      title: 'A message lookup returns ID 42',
      setup: 'A dashboard needs to open a message by its business key and separately count a small table of stored records. What can each ID tell you?',
      observations: ['The lookup uses `MessageId=JTE810` and the unique `MIIdx` index returns internal ID `42`.', 'The table used for the count has rows with IDs `1`, `2`, and `8`. There are no other rows.'],
    },
    {
      title: 'An object exists before its row does',
      setup: 'An importer has a valid object reference and plans to report the new row as committed. Trace what evidence it gets at each stage.',
      observations: ['The call to `%New()` returns an object reference. The importer sets its properties.', '`%Save()` returns a status while the caller still has an outer transaction open.'],
    },
  ],
  'T1.2': [
    {
      title: 'A product fails to save',
      setup: 'An import rejects a product even though its price is valid. Identify every field the importer needs to correct before retrying.',
      observations: ['The import record has no value for `Name`. The class declares it as required.', 'The record has `Category="Toys"`, which is outside the property’s `VALUELIST`. Its price is within range.'],
    },
    {
      title: 'Which orders belong in the regional shipment report?',
      setup: 'A report needs shipped orders in the North region, including a column stored only in the row. Work out the candidate IDs and any work still required.',
      observations: ['The shipment filter matches order IDs `1`, `3`, and `5`.', 'The North filter matches IDs `3`, `4`, and `5`. The report requires both filters to hold.'],
    },
    {
      title: 'One import accepts labels, documents and attachments',
      setup: 'Design the three properties. Explain which inputs need streaming and which must preserve raw bytes.',
      observations: ['The label has a known short maximum. The document is potentially large and must be read as text.', 'The attachment can contain arbitrary byte values. A later derived value still needs a defined calculation policy.'],
    },
  ],
  'T1.3': [
    {
      title: 'A method changes data the caller can still see',
      setup: 'A helper edits an array and a patient object, then clears its local object reference. Predict what the caller sees after the method returns.',
      observations: ['The caller passes the local array using dot syntax, and the helper writes a node through the parameter.', 'The object reference is passed by value. The helper edits a property through it before assigning an empty string to the parameter.'],
    },
    {
      title: 'Two counters share a method',
      setup: 'A job creates two counter instances. Track how their state changes through the calls and predict the result of the next call on the fresh instance.',
      observations: ['Instance `c` starts at `0`. It receives `Increment()`, `Increment(5)`, then `Increment()`.', 'The default argument is `1`. Instance `d` has been constructed but has received no calls.'],
    },
    {
      title: 'A subclass adds email validation',
      setup: 'A subclass must validate email while preserving the parent class’s validation contract. Decide what to return on both possible paths.',
      observations: ['The parent call made with `##super()` returns a validation status.', 'In this request the email passes the child check, but the parent check has already reported an error.'],
    },
  ],
  'T1.4': [
    {
      title: 'A JSON flag works in one place and fails in another',
      setup: 'The same spelling appears once in an ordinary assignment and once in a JSON literal. Explain the different outcomes.',
      observations: ['The ObjectScript assignment is `SET enabled=true`. No local variable named `true` has been set.', 'The second assignment uses the literal `{"active":true}`. The keyword is inside the JSON literal.'],
    },
    {
      title: 'Editing an array changes another view',
      setup: 'A routine edits what it treats as a copy of a dynamic array. Predict the value that another part of the application will read.',
      observations: ['Both `obj.values` and `arr` refer to the array initially containing `[10,20,30]`.', 'The routine calls `arr.%Set(1,99)`. Dynamic-array indexes start at zero.'],
    },
    {
      title: 'A repeat read returns a different chunk',
      setup: 'A stream containing `ABCDEF` is read in chunks. Track the next chunk and stream size after each operation.',
      observations: ['The code calls `Rewind()` and then `Read(3)`.', 'It calls `Read(3)` again without another rewind. None of the calls writes to the stream.'],
    },
  ],
  'T2.1': [
    {
      title: 'The item update rolls back but the order may survive',
      setup: 'A job rolls back part of a nested transaction and then commits. Work out which fields persist.',
      observations: ['At transaction level 1 it saves the order status. At level 2 it writes the total and the order items.', 'It then calls `TROLLBACK 1`, writes a note, and issues `TCOMMIT` at the outer level.'],
    },
    {
      title: 'A second worker touches a locked order',
      setup: 'Compare two possible versions of worker B. Decide when worker A’s lock protects the update and where a transaction would matter.',
      observations: ['Worker A acquires an incremental lock on the shared order resource and has yet to release it.', 'In one version B requests that same lock before updating. In the other B writes directly without requesting it.'],
    },
    {
      title: 'A third lock changes what is protected',
      setup: 'Follow a routine that acquires three order locks in sequence. What is still protected when another worker arrives?',
      observations: ['The first two acquisitions are `LOCK +^Order(1)` and `LOCK +^Order(2)`. Both succeed.', 'The third is `LOCK ^Order(3)` without the plus sign. That acquisition succeeds too.'],
    },
  ],
  'T2.2': [
    {
      title: 'A parent node exists but a direct read fails',
      setup: 'A report finds descendants under a node and tries to print the parent value. Use the inspection results to explain the failure and choose a safe read.',
      observations: ['The parent has descendants, and `$DATA(parent)` returns `10`.', 'A leaf with a scalar and no descendants returns `1`. The report needs the scalar at the exact parent node.'],
    },
    {
      title: 'The batch log disappears overnight',
      setup: 'Operations needs to investigate a finished batch the next day. Decide which fields identify an event and where the evidence should live.',
      observations: ['Each event has a counter value and a timestamp.', 'Events are recorded in `^||queryLog`, a process-private global. The batch process exits at the end of each run.'],
    },
    {
      title: 'The batch report only gives elapsed time',
      setup: 'Convert the aggregate timing into a per-operation figure and describe what to collect if the goal is to find unusually slow operations.',
      observations: ['The interval starts just before the workload and ends after the last operation.', 'The elapsed time is `2.5 seconds` for `100` operations. The run did not record individual durations.'],
    },
  ],
  'T2.3': [
    {
      title: 'A role name resembles the required role',
      setup: 'Review a permission check before it is released. Decide which evidence can establish permission for the operation.',
      observations: ['The effective role list contains `SuperAppAdmin`. The check looks for the text `AppAdmin` inside the list.', 'The operation is protected by a named resource and requires a specific permission on it.'],
    },
    {
      title: 'A search endpoint accepts a name and a sort order',
      setup: 'Review the query design. Determine which parts can be values and how the application should select query structure.',
      observations: ['The query has a fixed predicate `WHERE Name=?`. The requested name is available as a separate value.', 'The endpoint also supports sorting by a short list of approved fields and directions.'],
    },
    {
      title: 'An order update binds its values',
      setup: 'A code review has verified parameter binding. Decide what additional decision the application must make before allowing the update.',
      observations: ['The update uses embedded SQL with a bound host variable for `status`.', 'Several authenticated users can call the entry point, but only some are entitled to change order status.'],
    },
  ],
  'T3.1': [
    {
      title: 'Three kinds of batch state need a home',
      setup: 'Pick storage for each kind of state. Explain which readers should see it and how long it needs to survive.',
      observations: ['One value belongs only to its worker. Another must be visible to polling processes but can disappear on restart.', 'The audit record must survive restart. The deployment controls which physical database each shared global maps to.'],
    },
    {
      title: 'Two requests in one session see different counters',
      setup: 'A browser sends two requests with the same session cookie. Explain why the second request cannot read the state written by the first.',
      observations: ['Request A runs in process 1 and sets `^||counter` to `10`.', 'Request B runs in process 2. That process never initialized its own `^||counter`.'],
    },
    {
      title: 'A worker exits after taking a number',
      setup: 'The next job sees a gap in stored IDs. Decide which part of the workflow is atomic and what the gap can establish.',
      observations: ['The producer allocates ID `8` with `$INCREMENT`.', 'Allocating the ID and writing the payload are separate operations. The process exits between them.'],
    },
  ],
  'T3.2': [
    {
      title: 'The same input feeds a total and a label',
      setup: 'A routine uses two expressions on the same strings. Predict the result of each and explain the conversion.',
      observations: ['The input values are `"5 apples"` and `"3 oranges"`.', 'The total uses the `+` operator. The label uses the `_` operator without adding a separate space.'],
    },
    {
      title: 'A tax rate edit does not affect an existing build',
      setup: 'An include file has been updated, but the running service still reports the old tax. Determine where to look.',
      observations: ['The class was compiled when the macro `TaxRate` had the value `0.07`.', 'The include now says `0.08`. The calling class has not been recompiled.'],
    },
    {
      title: 'The cursor appears to deliver an extra row',
      setup: 'A report sometimes repeats its last row. Decide at which point in the fetch loop the report should use the host variables.',
      observations: ['A fetch with `SQLCODE=0` supplies the last row.', 'The next fetch sets `SQLCODE=100`. The processing code still has host variables from the prior iteration.'],
    },
  ],
  'T3.3': [
    {
      title: 'Three inputs all look blank on screen',
      setup: 'Diagnose the inputs without relying on what a printout looks like. Determine what is defined and what has a length.',
      observations: ['The first local variable was never assigned. The second explicitly contains `""`.', 'The third was set using `$CHAR(0)`. It appears blank in the same display.'],
    },
    {
      title: 'A score report includes missing results',
      setup: 'Compute the sum, average and both counts. Explain what would change if the business chose to treat missing scores as zero.',
      observations: ['The scores in the first three rows are `10`, `20`, and `30`.', 'Two other rows have SQL `NULL` for the score, but those rows still exist in the table.'],
    },
    {
      title: 'A city filter drops addresses with no city',
      setup: 'The report should include addresses outside Boston and addresses with no city recorded. Work out what the existing query returns and how to express the requirement.',
      observations: ['There are 30 Boston rows, 50 rows for other cities, and 20 with `NULL` for the city.', 'The current SQL predicate is `City <> ?`, with Boston bound as the parameter.'],
    },
  ],
  'T3.4': [
    {
      title: 'A renamed property reads empty on older rows',
      setup: 'After a schema change, new rows work but older values appear missing. Identify what to inspect before deciding whether to migrate.',
      observations: ['Older rows stored `Name` in slot `2`.', 'The new storage definition maps `FullName` to slot `4`. The old value still exists in the stored row.'],
    },
    {
      title: 'A new index compiles on a populated table',
      setup: 'The deployment calls the index ready immediately after compile. Determine what needs verifying before relying on it.',
      observations: ['The table already held rows before the index was defined.', 'The new index uses a different collation. Its definition compiled, but the team has not verified the index entries.'],
    },
    {
      title: 'An execution plan stays the same after tuning',
      setup: 'The team expected a new index to change an existing query plan. Work out which plan state to inspect and what evidence would justify a change.',
      observations: ['Statistics and available indexes changed since the old plan was selected.', 'The query has an existing frozen plan. A comparable execution measurement is not yet available.'],
    },
  ],
  'T3.5': [
    {
      title: 'An index finds every match but the query still reads rows',
      setup: 'Diagnose the read cost after the index lookup. Separate candidate selection from fetching the values that the query needs.',
      observations: ['The plan can find matching IDs through a selective index.', 'Some columns in the projection are stored only in the data rows, outside that index.'],
    },
    {
      title: 'The fastest execute call does not finish first',
      setup: 'Pick the faster query for a caller that consumes all results. Explain what a benchmark that measures only execute would miss.',
      observations: ['Query A executes in `10 ms` and fetches its results in `90 ms`.', 'Query B executes in `30 ms` and fetches the same results in `20 ms`.'],
    },
    {
      title: 'A proposed index changes the workload',
      setup: 'Plan an experiment to decide whether to keep the index. Identify what to hold constant and what to measure on both reads and writes.',
      observations: ['One baseline run used a cold cache, while a later run used a warm cache.', 'The new index can affect storage, write maintenance and build time as well as query execution.'],
    },
  ],
  'T4.2': [
    {
      title: 'Two imports display the same blank list field',
      setup: 'Determine how to preserve the distinction between an omitted element and an explicitly empty field when reading position 2.',
      observations: ['One list was built with `$LB("A",,"C")`. Another was built with `$LB("A","","C")`.', 'The caller needs a fallback for missing elements but wants explicitly empty values to remain empty.'],
    },
    {
      title: 'A list iterator needs visible element numbers',
      setup: 'The display currently prints the iterator’s cursor as a row number. Determine which state belongs to the iterator and which should be tracked separately.',
      observations: ['The cursor starts at 0. Each `$LISTNEXT` call can update the cursor and the output value.', 'The iterator returns 0 at the end. An omitted element can leave the output value undefined.'],
    },
    {
      title: 'A delimiter round trip changes the number of fields',
      setup: 'Diagnose why two values come back as three and determine what representation or contract would preserve the boundaries.',
      observations: ['The two original elements are `"A|B"` and `"C"`.', 'They are joined into `A|B|C`. The reader splits at every pipe and has no escaping rule.'],
    },
  ],
  'T4.3': [
    {
      title: 'A field and a character range sometimes match',
      setup: 'Choose an operation for a delimited field and one for a fixed-width slice. Explain what you would expect to happen with empty fields or padding.',
      observations: ['The original input is `A^BC^D`. The requested field is field 2, and the requested slice is characters 3 through 4.', 'Another feed includes adjacent delimiters. The fixed-width feed can pad a field with spaces.'],
    },
    {
      title: 'Two cleanup rules change the same word differently',
      setup: 'Predict both transformations independently. Identify what each one regards as a match.',
      observations: ['The original text is `banana`. One transformation replaces each substring `an` with `X`.', 'A separate transformation maps individual characters from the original text, changing `a` to `X` and `n` to `Y`.'],
    },
    {
      title: 'Cleaning a label changes its meaning',
      setup: 'The label needs trimmed edges and must display literally in HTML text. Decide which whitespace to retain and how to handle markup characters.',
      observations: ['The input has leading and trailing spaces and a meaningful space between two words.', 'Some labels contain literal markup characters. The destination is an HTML text node.'],
    },
  ],
  'T4.4': [
    {
      title: 'An arithmetic port produces a different total',
      setup: 'Trace the existing expression and then compare it with the version in which multiplication is grouped explicitly.',
      observations: ['The expression is `10-2*3+1` in ObjectScript.', 'The intended computation groups the multiplication, as in `10-(2*3)+1`.'],
    },
    {
      title: 'A packaging job needs full groups and leftovers',
      setup: 'Work out how many complete boxes can be filled and how many items remain. Check also the next whole-box boundary.',
      observations: ['The first batch has `47` items. Each box holds `8`.', 'The next batch has `48` items, with the same box capacity.'],
    },
    {
      title: 'A timer crosses midnight',
      setup: 'Choose one clock for local wall time, one for a UTC event timestamp, and one for measuring elapsed execution time.',
      observations: ['A job starts shortly before midnight and ends shortly afterward. Its current timer subtracts the two local seconds-of-day fields.', 'The audit trail also needs a UTC timestamp with fractions, independently of the duration measurement.'],
    },
  ],
  'T4.5': [
    {
      title: 'A field is present but the condition rejects it',
      setup: 'Compare numeric truth conversion with a check for nonempty text. Predict both outcomes for the two inputs.',
      observations: ['The condition receives `"abc"` in one record and `"1abc"` in another.', 'The user-visible requirement is to detect any nonempty text. The current condition uses the input directly as a Boolean.'],
    },
    {
      title: 'A loop must skip, stop or return',
      setup: 'Choose the control action at each point. Trace where execution resumes after each action.',
      observations: ['A row with an unimportant flag should be skipped while processing continues with the next row.', 'A sentinel should exit the loop and let the method finish its cleanup. After cleanup the method must deliver a value to the caller.'],
    },
    {
      title: 'A threshold rule misses the boundary',
      setup: 'Predict the result for all three inputs and explain how a previous value could survive when one branch is missing.',
      observations: ['The logic assigns `big` when `x>5` and `small` when `x<5`.', 'The inputs are `4`, `5`, and `6`. There is no assignment for the exact threshold in the current rule.'],
    },
  ],
  'T4.6': [
    {
      title: 'A method receives an invalid object reference',
      setup: 'Plan the checks before calling an instance method. Distinguish a missing object from an object with the wrong inheritance relationship.',
      observations: ['The method’s declared parameter type is an object class. One caller supplies an empty reference.', 'A second caller supplies an object that relates to the expected type through a secondary superclass.'],
    },
    {
      title: 'A dispatcher selects a method and a property at runtime',
      setup: 'Decide what the dispatcher needs to verify before using dynamic access. Then trace the two allowed operations.',
      observations: ['The allowed method `Add` receives the arguments `10` and `20`.', 'The allowed property `Timeout` receives the value `30`. Both member names are selected at runtime.'],
    },
    {
      title: 'A tool mixes declarations and instance data',
      setup: 'Choose where to look for source declarations, compiled methods and an actual property value.',
      observations: ['An inherited method is callable on the class but is not written in that class’s source.', 'The tool also needs to show `Timeout` as set on one particular instance.'],
    },
  ],
  'T4.7': [
    {
      title: 'A stream consumer needs to read an attachment twice',
      setup: 'Choose how to store the attachment and show what the reader must do before reading it from the beginning again.',
      observations: ['The attachment consists of arbitrary bytes. Its destination is a file.', 'The first read advances the cursor. A second consumer needs the same content from the beginning.'],
    },
    {
      title: 'The HTTP call succeeds but the application request fails',
      setup: 'Decide which checks are needed before parsing the response as a successful result.',
      observations: ['The HTTP client call returns a successful `%Status` for the transport operation.', 'The HTTP response has status code `404` and supplies its body as a stream.'],
    },
    {
      title: 'The SMTP server accepts a message',
      setup: 'Decide what the application can report after submission, and what would require later delivery information.',
      observations: ['The message has recipients, subject, and body. The SMTP send operation returns success.', 'No recipient-side delivery report or read receipt is available.'],
    },
  ],
  'T5.1': [
    {
      title: 'A build fails before it can run',
      setup: 'Locate the earliest failing stage and choose what to inspect before changing configuration.',
      observations: ['The error identifies a macro that should originate in an included file.', 'The method has never executed. No runtime values or database operations appear in the failure.'],
    },
    {
      title: 'Two timer readings need a duration',
      setup: 'Choose the reading that supports elapsed-time subtraction and report the duration in milliseconds.',
      observations: ['The elapsed timer `$ZHOROLOG` readings differ by `0.625` seconds.', 'A separate log includes `$HOROLOG`, which records local day and seconds of day.'],
    },
    {
      title: 'A slowdown could be system-wide, SQL-specific or in one routine',
      setup: 'Plan what to measure for each explanation and describe how to make cumulative counters comparable.',
      observations: ['The system monitor reports workload and I/O counters. SQL diagnostics expose the plan and work done by each query.', 'The suspect routine can also be measured with line-level hit counts and timing.'],
    },
  ],
  'T5.2': [
    {
      title: 'One failure returns and the other throws',
      setup: 'Trace how the caller detects each failure. Decide what change would make the returned error go through the exception handler.',
      observations: ['One method returns an error `%Status` without throwing.', 'A second method throws an exception inside a `TRY` block.'],
    },
    {
      title: 'An exception is logged but the caller sees success',
      setup: 'Decide which failures the handler can recover from and what it should report if recovery never happened.',
      observations: ['The catch block records the exception and useful context.', 'It then returns success for every exception, including failures from which it did not recover.'],
    },
    {
      title: 'A caller must report several related failures',
      setup: 'Design how to retain the error details for propagation and show a readable message to an operator.',
      observations: ['Several structured statuses have been collected during processing.', 'The caller needs both the individual failures for handling and a human-readable representation for display.'],
    },
  ],
  'T5.3': [
    {
      title: 'Three failures look like missing data',
      setup: 'Identify what is actually missing in each operation and decide what to fix at the point of failure.',
      observations: ['One line reads `City` after the code assigned `city`. Another reads an array node after traversal returns its end marker.', 'A third line dereferences a property through an empty object reference.'],
    },
    {
      title: 'Three routines lack a stopping rule',
      setup: 'Choose a termination or boundary guard for each routine before changing any depth or size limit.',
      observations: ['A recursive factorial routine can continue calling itself without a base case. A graph traversal can revisit the same nodes.', 'An average routine can reach division with a count of zero.'],
    },
    {
      title: 'A missing score changes the reported average',
      setup: 'Compute the average under two missing-data policies and decide which policy the report would need to state.',
      observations: ['Three present scores total `70`.', 'The fourth record has no score. Compare omitting it with treating its score as zero.'],
    },
  ],
};
