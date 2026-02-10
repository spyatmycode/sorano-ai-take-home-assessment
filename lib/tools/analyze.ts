import { tool } from "ai";
import { z } from "zod";
import { spawnSync } from "child_process";

export const analyzeTool = tool({
  description:
    "Execute Python code for data analysis, calculations, or processing. The LLM writes Python code, and this tool runs it and returns the output.",
  parameters: z.object({
    code: z.string().describe("The Python code to execute. Must be valid Python 3 code that prints results to stdout."),
  }),
  execute: async ({ code }) => {
    try {
      // Execute the code using python3
      // We pass '-' as an argument to tell Python to read the script from stdin
      // We pass the actual code via the 'input' option
      const result = spawnSync("python3", ["-"], {
        input: code,
        encoding: "utf-8",
        timeout: 10000, // 10 second timeout
      });

      // Handle system-level errors (e.g., python3 not found)
      if (result.error) {
        return {
          error: "System error executing Python",
          details: result.error.message,
          hint: "Ensure 'python3' is installed and available in your PATH.",
        };
      }

      // Return the execution results
      return {
        stdout: result.stdout,
        stderr: result.stderr,
        exitCode: result.status,
      };
    } catch (error) {
      return {
        error: "Unexpected error during execution",
        details: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
});