const readline = require("readline/promises");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function run() {
  const numbers = [];

  for (let i = 0; i < 10; i++) {
    const input = await rl.question(`Enter integer ${i + 1}: `);
    const num = parseInt(input, 10);
    numbers.push(num);
  }
  // Print the stored array on screen
  console.log("\nStored numbers:");
  for (let i = 0; i < numbers.length; i++) {
    console.log(numbers[i]);
  }
  // Find sum and product of the user's array (removed duplicate const numbers)
  let sum = 0;
  let product = 1;
  for (let i = 0; i < numbers.length; i++) {
    sum += numbers[i];
    product *= numbers[i];
  }
  console.log("\nArray:", numbers);
  console.log("Sum:", sum);
  console.log("Product:", product);
  rl.close();
}
run();// calls function first time to run the program