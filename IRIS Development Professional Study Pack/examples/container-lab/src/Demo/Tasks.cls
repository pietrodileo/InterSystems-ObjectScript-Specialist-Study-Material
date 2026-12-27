/// Demonstrates child status only; this is not a durable queue implementation.
Class Demo.Tasks Extends %RegisteredObject
{
ClassMethod Run(runId As %String)
{
    Try {
        Set ^DemoJob(runId)="running"
        Hang 1
        Set ^DemoJob(runId)="done"
    } Catch ex {
        Set ^DemoJob(runId)="failed"
        // A real worker records a sanitized diagnostic and correlation ID.
    }
}
}
