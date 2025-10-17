from psycopg2 import pool
from config import HOST, USER, PASSWORD, DATABASE

_connection_pool = None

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
