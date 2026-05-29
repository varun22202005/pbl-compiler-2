function syntaxAnalyzer(tokens) {

    const errors = [];
    const ast = [];

    let current = 0;

    // ==========================================
    // Utility Functions
    // ==========================================

    function peek() {
        return tokens[current];
    }

    function previous() {
        return tokens[current - 1];
    }

    function advance() {
        if (current < tokens.length) {
            current++;
        }
        return previous();
    }

    function isAtEnd() {
        return current >= tokens.length;
    }

    function checkValue(value) {
        if (isAtEnd()) return false;
        return peek().value === value;
    }

    function checkType(type) {
        if (isAtEnd()) return false;
        return peek().type === type;
    }

    function matchValue(...values) {

        for (const value of values) {

            if (checkValue(value)) {
                advance();
                return true;
            }
        }

        return false;
    }

    function consume(value, message) {

        if (checkValue(value)) {
            return advance();
        }

        errors.push({
            line: peek()?.line || 0,
            error: message
        });

        return null;
    }

    // ==========================================
    // Bracket Validation
    // ==========================================

    function validateBrackets() {

        const stack = [];

        const pairs = {
            "(": ")",
            "{": "}",
            "[": "]"
        };

        for (const token of tokens) {

            if (pairs[token.value]) {

                stack.push(token.value);
            }

            else if (
                token.value === ")" ||
                token.value === "}" ||
                token.value === "]"
            ) {

                const last = stack.pop();

                if (
                    !last ||
                    pairs[last] !== token.value
                ) {

                    errors.push({
                        line: token.line,
                        error: `Unexpected '${token.value}'`
                    });
                }
            }
        }

        if (stack.length > 0) {

            errors.push({
                line: 0,
                error: "Unclosed brackets detected"
            });
        }
    }

    // ==========================================
    // Expression Parser
    // ==========================================

    function parseExpression() {

        let expression = [];

        let squareDepth = 0;
        let roundDepth = 0;

        while (!isAtEnd()) {

            if (
                checkValue(";") &&
                squareDepth === 0 &&
                roundDepth === 0
            ) {
                break;
            }

            if (
                checkValue(")") &&
                roundDepth === 0 &&
                squareDepth === 0
            ) {
                break;
            }

            if (checkValue("[")) squareDepth++;
            if (checkValue("]")) squareDepth--;

            if (checkValue("(")) roundDepth++;
            if (checkValue(")")) roundDepth--;

            expression.push(
                advance()
            );
        }

        if (expression.length === 0) {

            errors.push({
                line: peek()?.line || 0,
                error: "Expected expression"
            });
        }

        return {
            type: "Expression",
            value: expression
        };
    }

    // ==========================================
    // Variable Declaration
    // ==========================================

    function parseVariableDeclaration() {

        const keyword = advance();

        if (!checkType("IDENTIFIER")) {

            errors.push({
                line: keyword.line,
                error: "Expected variable name"
            });

            return null;
        }

        const identifier = advance();

        if (!matchValue("=")) {

            errors.push({
                line: identifier.line,
                error: "Expected '=' after variable"
            });

            return null;
        }

        const expression =
            parseExpression();

        consume(
            ";",
            "Missing semicolon after declaration"
        );

        return {
            type: "VariableDeclaration",
            keyword: keyword.value,
            identifier: identifier.value,
            expression
        };
    }

    // ==========================================
    // Assignment
    // ==========================================

    function parseAssignment() {

        const identifier = advance();

        if (!matchValue("=")) {

            errors.push({
                line: identifier.line,
                error: "Expected '=' in assignment"
            });

            return null;
        }

        const expression =
            parseExpression();

        consume(
            ";",
            "Missing semicolon after assignment"
        );

        return {
            type: "Assignment",
            identifier: identifier.value,
            expression
        };
    }

    // ==========================================
    // Method Call
    // Example:
    // arr.push(40);
    // ==========================================

    function parseMethodCall() {

        const objectName =
            advance().value;

        consume(
            ".",
            "Expected '.' after object"
        );

        if (!checkType("IDENTIFIER")) {

            errors.push({
                line: peek()?.line || 0,
                error: "Expected method name"
            });

            return null;
        }

        const methodName =
            advance().value;

        consume(
            "(",
            "Expected '('"
        );

        let args = [];

        while (
            !isAtEnd() &&
            !checkValue(")")
        ) {

            args.push(
                advance()
            );
        }

        consume(
            ")",
            "Expected ')'"
        );

        consume(
            ";",
            "Missing semicolon after method call"
        );

        return {
            type: "MethodCall",
            objectName,
            methodName,
            args
        };
    }

    // ==========================================
    // IF Statement
    // ==========================================

    function parseIfStatement() {

        advance();

        consume(
            "(",
            "Expected '(' after if"
        );

        const condition =
            parseExpression();

        consume(
            ")",
            "Expected ')'"
        );

        consume(
            "{",
            "Expected '{'"
        );

        let body = [];

        while (
            !isAtEnd() &&
            !checkValue("}")
        ) {

            body.push(
                parseStatement()
            );
        }

        consume(
            "}",
            "Expected '}'"
        );

        return {
            type: "IfStatement",
            condition,
            body
        };
    }

    // ==========================================
    // WHILE Statement
    // ==========================================

    function parseWhileStatement() {

        advance();

        consume(
            "(",
            "Expected '(' after while"
        );

        const condition =
            parseExpression();

        consume(
            ")",
            "Expected ')'"
        );

        consume(
            "{",
            "Expected '{'"
        );

        let body = [];

        while (
            !isAtEnd() &&
            !checkValue("}")
        ) {

            body.push(
                parseStatement()
            );
        }

        consume(
            "}",
            "Expected '}'"
        );

        return {
            type: "WhileStatement",
            condition,
            body
        };
    }

    // ==========================================
    // FOR Statement
    // ==========================================

    function parseForStatement() {

        advance();

        consume(
            "(",
            "Expected '(' after for"
        );

        while (
            !isAtEnd() &&
            !checkValue(")")
        ) {

            advance();
        }

        consume(
            ")",
            "Expected ')'"
        );

        consume(
            "{",
            "Expected '{'"
        );

        let body = [];

        while (
            !isAtEnd() &&
            !checkValue("}")
        ) {

            body.push(
                parseStatement()
            );
        }

        consume(
            "}",
            "Expected '}'"
        );

        return {
            type: "ForStatement",
            body
        };
    }

    // ==========================================
    // Statement Dispatcher
    // ==========================================

    function parseStatement() {

        if (
            checkValue("let") ||
            checkValue("var") ||
            checkValue("const")
        ) {

            return parseVariableDeclaration();
        }

        if (checkValue("if")) {
            return parseIfStatement();
        }

        if (checkValue("while")) {
            return parseWhileStatement();
        }

        if (checkValue("for")) {
            return parseForStatement();
        }

        if (checkType("IDENTIFIER")) {

            const nextToken =
                tokens[current + 1];

            if (
                nextToken &&
                nextToken.value === "."
            ) {

                return parseMethodCall();
            }

            return parseAssignment();
        }

        advance();
return null;
}


    // ==========================================
    // Start Parsing
    // ==========================================

    validateBrackets();

    while (!isAtEnd()) {

        const statement =
            parseStatement();

        if (statement) {
            ast.push(statement);
        }
    }

    // ==========================================
    // Final Result
    // ==========================================

    return {

        success:
            errors.length === 0,

        totalTokens:
            tokens.length,

        totalStatements:
            ast.length,

        ast,

        errors,

        message:
            errors.length === 0
                ? "Syntax Analysis Completed Successfully"
                : "Syntax Errors Detected"
    };
}

module.exports = syntaxAnalyzer;