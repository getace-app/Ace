// generate a random digits
exports.generateRandomDigits = (length = 5) => {
    let min = 1;
    // min will end up to be 10......
    for(let i = 0; i < length-1; i++){
        min *= 10
    }
    const max = (min * 10) - 1; // produces something like 99.....
    return Math.floor(Math.random() * (max - min) + min);
}