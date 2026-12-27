/// Minimal persistent row used by the Study SQL and Python examples.
Class Demo.Person Extends %Persistent
{
Property Name As %String(MAXLEN = 100) [ Required ];
Index NameLookup On Name;
}
