from psycopg2 import pool
from psycopg2.extras import RealDictCursor, RealDictRow
from config import HOST, USER, PASSWORD, DATABASE

from enum import Enum

class FetchMode(Enum):
    NONE = 'none'
    ONE = 'one'
    ALL = 'all'

_connection_pool : pool.SimpleConnectionPool = None

def start_pool():
    global _connection_pool
    if _connection_pool is not None:
        return

    _connection_pool = pool.SimpleConnectionPool(
        minconn=50,
        maxconn=1000,
        host=HOST,
        user=USER,
        password=PASSWORD,
        database=DATABASE
    )

def get_connection():
    global _connection_pool
    if _connection_pool is None:
        start_pool()
    return _connection_pool.getconn()

def release_connection(conn):
    global _connection_pool
    if _connection_pool:
        _connection_pool.putconn(conn)

def close_pool():
    global _connection_pool
    if _connection_pool:
        _connection_pool.closeall()
        _connection_pool = None

def execute_query(
        query : str,
        params : tuple | None = None,
        fetch : FetchMode = FetchMode.NONE,
        as_dict : bool = False
    ) -> list[tuple] | list[RealDictRow] | None:
    try:
        db = get_connection()
        if as_dict:
            cursor = db.cursor(cursor_factory=RealDictCursor)
        else:
            cursor = db.cursor()

        cursor.execute(query, params or ())

        result = None
        if fetch == FetchMode.ONE:
            result = cursor.fetchone()
        elif fetch == FetchMode.ALL:
            result = cursor.fetchall()

        return result

    except Exception as e:
        print(f"Error: {e}")
        return None

    finally:
        cursor.close()
        release_connection(db)
