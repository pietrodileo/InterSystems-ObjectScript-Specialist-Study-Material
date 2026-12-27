/// Requires Embedded Python to be available in the selected IRIS image.
Class Demo.PythonDemo Extends %RegisteredObject
{
ClassMethod Double(value As %Integer) As %Integer [ Language = python ]
{
    return int(value) * 2
}
ClassMethod Echo(ByRef result As %String)
{
    Set result="from ObjectScript"
}
}
