/**
 * Java Sample — Student record system with inheritance
 * Demonstrates: KEYWORD, IDENTIFIER, NUMBER, OPERATOR, DELIMITER, STRING
 */

package university;

import java.util.ArrayList;
import java.util.List;

abstract class Person {
    protected String name;
    protected int age;

    public Person(String name, int age) {
        this.name = name;
        this.age = age;
    }

    public abstract String getDescription();

    public String getName() {
        return name;
    }
}

class Student extends Person {
    private String studentId;
    private double gpa;

    public Student(String name, int age, String studentId, double gpa) {
        super(name, age);
        this.studentId = studentId;
        this.gpa = gpa;
    }

    @Override
    public String getDescription() {
        return "Student: " + name + " (ID: " + studentId + ", GPA: " + gpa + ")";
    }

    public boolean isHonorsStudent() {
        return gpa >= 3.5;
    }
}

class Professor extends Person {
    private String department;
    private double salary;

    public Professor(String name, int age, String department, double salary) {
        super(name, age);
        this.department = department;
        this.salary = salary;
    }

    @Override
    public String getDescription() {
        return "Prof. " + name + " - " + department + " Department";
    }
}

public class Main {
    public static void main(String[] args) {
        List<Person> people = new ArrayList<>();
        people.add(new Student("Alice", 20, "S12345", 3.8));
        people.add(new Professor("Dr. Smith", 45, "Computer Science", 95000));

        for (Person p : people) {
            System.out.println(p.getDescription());
        }
    }
}
