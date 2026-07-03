/**
 * C++ Sample — Matrix operations with classes and templates
 * Demonstrates: KEYWORD, IDENTIFIER, NUMBER, OPERATOR, DELIMITER, STRING, ERROR
 */

#include <iostream>
#include <vector>

template <typename T>
class Matrix {
private:
    int rows, cols;
    std::vector<std::vector<T>> data;

public:
    Matrix(int r, int c) : rows(r), cols(c) {
        data.resize(rows, std::vector<T>(cols, 0));
    }

    T get(int i, int j) const {
        if (i >= 0 && i < rows && j >= 0 && j < cols) {
            return data[i][j];
        }
        throw std::out_of_range("Index out of bounds");
    }

    void set(int i, int j, T value) {
        if (i >= 0 && i < rows && j >= 0 && j < cols) {
            data[i][j] = value;
        }
    }

    Matrix<T> add(const Matrix<T>& other) const {
        Matrix<T> result(rows, cols);
        for (int i = 0; i < rows; i++) {
            for (int j = 0; j < cols; j++) {
                result.data[i][j] = data[i][j] + other.data[i][j];
            }
        }
        return result;
    }
};

int main() {
    Matrix<int> a(2, 2);
    a.set(0, 0, 1);
    a.set(0, 1, 2);
    a.set(1, 0, 3);
    a.set(1, 1, 4);

    auto b = a;
    auto c = a.add(b);

    std::cout << "Matrix addition complete" << std::endl;
    return 0;
}
