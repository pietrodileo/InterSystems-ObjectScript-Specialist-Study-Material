"""External InterSystems Python DB-API client for the loopback teaching lab.

Install a compatible vendor driver exposing iris.connect(). Remote use requires
its documented TLS/server-validation settings; this is not a remote template.
"""
import argparse
import os
import iris


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--insert", action="store_true", help="Insert one Ada row")
    args = parser.parse_args()
    conn = iris.connect(
        os.environ.get("IRIS_CONNECTION", "localhost:1972/USER"),
        os.environ["IRIS_USER"],
        os.environ["IRIS_PASSWORD"],
    )
    cur = conn.cursor()
    try:
        if args.insert:
            try:
                cur.execute("INSERT INTO Demo.Person (Name) VALUES (?)", ("Ada",))
                conn.commit()
            except Exception:
                conn.rollback()
                raise
        cur.execute("SELECT ID,Name FROM Demo.Person WHERE Name = ?", ("Ada",))
        row = cur.fetchone()
        while row is not None:
            print(row[:])
            row = cur.fetchone()
    finally:
        cur.close()
        conn.close()


if __name__ == "__main__":
    main()
