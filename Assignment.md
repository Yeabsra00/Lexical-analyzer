**COMPUTER SCIENCE — YEAR 3** 

**GROUP PROJECT .** 

## **Web-Based Lexical Analyzer** 

Build a system that converts source code into lexemes and tokens with maximum accuracy. 

Team size Token categories Primary goal **5 students** _≥_ **5 types Max accuracy** 

## **Project Overview** 

Design and develop a web-based application that accepts source code as input and outputs a structured table of **lexemes** and their corresponding **tokens** . Your system must achieve the highest possible tokenization accuracy. You are free to choose any programming language, framework, or parsing tool — what is graded is correctness, accuracy, and the quality of your lexical analysis engine. 

## **Required Token Categories** 

|**Token**|**Examples**|**Notes**|
|---|---|---|
|**KEYWORD**|if, while, int, return, for|Reserved words of the language|
|**IDENTIFIER**|x, myVar, calcTotal|Variable and function names|
|**OPERATOR**|+ _−_= * / == != _<_=|Arithmetic, relational, assignment|
|**NUMBER**|42, 3.14, 0.001|Integer and decimal literals|
|**DELIMITER**|; , _{ }_ ( )|Punctuation and grouping symbols|
|**ERROR**|@ # `$ (unrecognized)|Never crash — output ERROR token|



## **System Requirements** 

|**Frontend**|Text area for pasting source code · File upload (.txt, .py, .cpp, .docx) · Convert button ·|
|---|---|
||Results table with columns: **Lexeme, Token Type, Line Number, Column Number**.|
|**Lexical Engine**|Must identify all required token types · Skip whitespace and track newlines for accurate|
||line/column reporting · Handle invalid characters gracefully — output an **ERROR** token,|
||never crash.|
|**Technology**|Use any stack: Python (Flask/FastAPI + PLY/regex), Java (Spring Boot + ANTLR), Node.js|
||(Express + Moo.js/regex), or anything else. **Accuracy and correctness are what matter**,|
||not the framework.|



## **Deliverables & Grading** 

**1. System architecture diagram** frontend _↔_ backend _↔_ file handler 

**2. Token specification table** 

|**Criterion**|**Marks**|
|---|---|
|Tokenization accuracy on test cases|**10%**|
|Line & column number tracking|**10%**|
|Error handling (no crashes)|**10%**|
|Frontend usability & fle upload|**5%**|
|Report, diagram & code quality|**5%**|



   - regex or rules for every token type 

**3. Source code on GitHub / GitLab** 

with local setup instructions 

## **4. Live demo or short demo video** 

showing the system on real code 

**Important:** Accuracy is the primary evaluation criterion. Submissions will be tested on hidden source code samples from multiple programming languages. Groups may use regex engines, lexer generators (PLY, ANTLR, Moo.js), or build a hand-written state machine — the choice is yours. What matters is that your tokenizer produces correct output. 

