"""
Python Sample — Fibonacci with type hints and error handling
Demonstrates: KEYWORD, IDENTIFIER, NUMBER, OPERATOR, DELIMITER, STRING
"""

def fibonacci(n: int) -> int:
    """Calculate the nth Fibonacci number recursively."""
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)


def main() -> None:
    # Print the first 10 Fibonacci numbers
    for i in range(10):
        result = fibonacci(i)
        print(f"fib({i}) = {result}")


if __name__ == "__main__":
    main()
