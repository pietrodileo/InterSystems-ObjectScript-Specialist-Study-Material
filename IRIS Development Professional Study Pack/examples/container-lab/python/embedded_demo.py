"""Run within IRIS Embedded Python, never with an unrelated external iris module."""
import iris


def main():
    out = iris.ref(None)
    iris.cls("Demo.PythonDemo").Echo(out)
    print(out.value)
    print(iris.cls("Demo.PythonDemo").Double(21))

    person = iris.cls("Demo.Person")._New()
    person.Name = "Ada"
    # This script owns a top-level transaction. Do not call it inside another one.
    iris.tstart()
    try:
        status = person._Save()
        if iris.cls("%SYSTEM.Status").IsError(status):
            raise RuntimeError("Demo person save failed")
        iris.tcommit()
    except Exception:
        iris.trollback()
        raise

    stmt = iris.sql.prepare("SELECT ID,Name FROM Demo.Person WHERE Name = ?")
    for row in stmt.execute("Ada"):
        print(row)
    print("Created ID:", person._Id())
    # Global-reference access is in-process; this is not a DB-API cursor.
    demo = iris.gref("^DemoPython")
    demo["last"] = "embedded"
    print(demo["last"])


if __name__ == "__main__":
    main()
