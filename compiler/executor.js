const vm = require("vm");

function executeAST(syntaxResult, sourceCode = "") {

    if (!syntaxResult.success) {

        return {
            success: false,
            output: null,
            error: "Cannot execute code because syntax analysis failed."
        };
    }

    try {

        const logs = [];

        const sandbox = {

            console: {
                log: (...args) => {
                    logs.push(args);
                }
            }
        };

        vm.createContext(sandbox);

        vm.runInContext(
            sourceCode,
            sandbox
        );

console.log("SANDBOX AFTER EXECUTION:");
console.log(sandbox);

        const output = {};

for (const key in sandbox) {

    if (
        key !== "console"
    ) {

        output[key] =
            sandbox[key];
    }
}

return {

    success: true,

    output,

    consoleOutput: logs,

    message:
        "Execution Completed Successfully"
};

    } catch (error) {

        return {

            success: false,

            output: null,

            error: error.message
        };
    }
}

module.exports = executeAST;