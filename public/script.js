// ======================================================
// Compile Code
// ======================================================

async function compileCode() {

    const codeEditor =
        document.getElementById("code");

    const resultBox =
        document.getElementById("result");

    const code =
        codeEditor.value.trim();

    // ----------------------------------------
    // Empty Input Check
    // ----------------------------------------

    if (!code) {

        resultBox.innerHTML =
            "⚠ Please enter some source code.";

        return;
    }

    // ----------------------------------------
    // Loading State
    // ----------------------------------------

    resultBox.innerHTML =
        "⏳ Running Lexical Analysis...\n";

    try {

        const response =
            await fetch("/compile", {

                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    code
                })
            });

        const data =
            await response.json();

        // ----------------------------------------
        // Error Handling
        // ----------------------------------------

        if (!data.success) {

            let errorOutput = "";

            errorOutput +=
                "❌ COMPILATION FAILED\n\n";

            errorOutput +=
                `PHASE : ${data.phase}\n\n`;

            if (data.errors) {

                errorOutput +=
                    "ERRORS:\n";

                data.errors.forEach(
                    (error, index) => {

                        errorOutput +=
                            `${index + 1}. `;

                        if (
                            typeof error ===
                            "object"
                        ) {

                            errorOutput +=
                                `${error.error}\n`;
                        }

                        else {

                            errorOutput +=
                                `${error}\n`;
                        }
                    }
                );
            }

            resultBox.textContent =
                errorOutput;

            return;
        }

        // ----------------------------------------
        // Success Output
        // ----------------------------------------

        let output = "";

        output +=
            "✅ COMPILATION SUCCESSFUL\n";

        output +=
            "========================================\n\n";

        // ----------------------------------------
        // Lexical Analysis
        // ----------------------------------------

        output +=
            "🔍 LEXICAL ANALYSIS\n";

        output +=
            "----------------------------------------\n";

        output +=
            `Total Tokens : ${data.lexicalAnalysis.totalTokens}\n\n`;

        if (
            data.lexicalAnalysis.tokens &&
            data.lexicalAnalysis.tokens.length
        ) {

            data.lexicalAnalysis.tokens.forEach(
                token => {

                    output +=
                        `[${token.type}] -> ${token.value}\n`;
                }
            );
        }

        // ----------------------------------------
        // Syntax Analysis
        // ----------------------------------------

        output +=
            "\n\n📚 SYNTAX ANALYSIS\n";

        output +=
            "----------------------------------------\n";

        output +=
            `Status : ${data.syntaxAnalysis.message}\n`;

        output +=
            `Statements : ${data.syntaxAnalysis.totalStatements}\n`;

        output +=
            `Tokens : ${data.syntaxAnalysis.totalTokens}\n`;

        // ----------------------------------------
        // AST
        // ----------------------------------------

        output +=
            "\n\n🌳 ABSTRACT SYNTAX TREE (AST)\n";

        output +=
            "----------------------------------------\n";

        output +=
            JSON.stringify(
                data.syntaxAnalysis.ast,
                null,
                2
            );

        // ----------------------------------------
        // Execution
        // ----------------------------------------

        output +=
            "\n\n⚙ EXECUTION RESULT\n";

        output +=
            "----------------------------------------\n";

        output +=
            JSON.stringify(
                data.execution.output,
                null,
                2
            );

        output +=
            "\n\n========================================\n";

        output +=
            "Program Executed Successfully";

        resultBox.textContent =
            output;

    } catch (error) {

        resultBox.textContent =
            "❌ SERVER ERROR\n\n" +
            error.message;

        console.error(error);
    }
}

// ======================================================
// Clear Output
// ======================================================

function clearOutput() {

    document.getElementById("code").value = "";

    document.getElementById("result").textContent =
        "Waiting for compilation...";
}

// ======================================================
// Load Example Program
// ======================================================

function loadExample() {

    document.getElementById("code").value =

`let a = 10;
let b = 20;
let c = a + b;

if(a < b){
    a = a + 50;
}`;
}

// ======================================================
// Keyboard Shortcut
// Ctrl + Enter
// ======================================================

document.addEventListener(
    "keydown",
    function(event) {

        if (
            event.ctrlKey &&
            event.key === "Enter"
        ) {

            compileCode();
        }
    }
);

// ======================================================
// Welcome Message
// ======================================================

window.onload = () => {

    console.log(
        "Mini Compiler Simulator Loaded"
    );
};