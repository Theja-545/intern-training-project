const readline = require("readline/promises");
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const add = (a, b) => a + b;
const substract = (a, b) => a - b;
const multi = (a, b) => a * b;
const dev = (a, b) => (b != 0 ? a / b : "Error");
async function run() {
  while (true) {
    const operator = await rl.question("Enter your operator (+, -, *, /) or 'exit' to stop: ");

    if (operator.toLowerCase() === "exit") {
      rl.close();
      break;
    }

    const n1 = Number(await rl.question("Enter the first number: "));
    const n2 = Number(await rl.question("Enter the second number : "));
    let result;

    switch (operator) {
      case "+":
        result = add(n1, n2);
        break;
      case "-":
        result = substract(n1, n2);
        break;
      case "*":
        result = multi(n1, n2);
        break;
      case "/":
        result = dev(n1, n2);
        break;
      default:
        result = "Invalid operator";
    }

    console.log("Result:", result);
  }
}
run();