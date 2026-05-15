const canvas = document.getElementById('wheel');
const ctx = canvas.getContext('2d');
const spinBtn = document.getElementById('spin-btn');
const resultText = document.getElementById('result');

const rouletteNumbers = [
    0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10,
    5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
];

const totalSlices = rouletteNumbers.length;
const sliceAngle = (2 * Math.PI) / totalSlices; // Angle per number in radians

let currentAngle = 0; 
let isSpinning = false;

// Helper function to get color of a number
function getNumberColor(num) {
    if (num === 0) return '#008000';
    const blacks = [2,4,6,8,10,11,13,15,17,20,22,24,26,28,29,31,33,35];
    return blacks.includes(num) ? '#000000' : '#d1231b';
}

// Function to draw the roulette wheel based on the current angle
function drawWheel(angleOffset) {
    const radius = canvas.width / 2;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Save context to rotate the whole canvas
    ctx.save();
    ctx.translate(radius, radius);
    ctx.rotate(angleOffset);

    for (let i = 0; i < totalSlices; i++) {
        const num = rouletteNumbers[i];
        const startAngle = i * sliceAngle;
        const endAngle = startAngle + sliceAngle;

        // Draw the slice
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, radius - 10, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = getNumberColor(num);
        ctx.fill();
        ctx.strokeStyle = '#white';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Draw the text (numbers)
        ctx.save();
        ctx.rotate(startAngle + sliceAngle / 2);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(num.toString(), radius - 25, 5);
        ctx.restore();
    }

    ctx.restore(); // Restore back to normal unrotated canvas

    // Draw the center circle
    ctx.beginPath();
    ctx.arc(radius, radius, 30, 0, 2 * Math.PI);
    ctx.fillStyle = '#1c1c1c';
    ctx.fill();
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(radius, radius, 15, 0, 2 * Math.PI);
    let gradient = ctx.createRadialGradient(radius - 4, radius - 4, 2, radius, radius, 15);
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(0.3, '#d4af37');
    gradient.addColorStop(1, '#aa820a');
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw a static pointer at the top pointing down
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.moveTo(radius, 30);
    ctx.lineTo(radius - 15, 5);
    ctx.lineTo(radius + 15, 5);
    ctx.closePath();
    ctx.fill();
}

// Initial draw
drawWheel(currentAngle);

spinBtn.addEventListener('click', () => {
    if (isSpinning) return;

    isSpinning = true;
    spinBtn.disabled = true;
    resultText.innerText = "Spinning...";

    // Determine physics-like variables for the spin
    let spinSpeed = Math.random() * 0.3 + 0.4; // Initial velocity
    const friction = 0.985; // Slows down over time

    function animate() {
        spinSpeed *= friction; // Apply friction
        currentAngle += spinSpeed; // Move the wheel

        drawWheel(currentAngle);

        // If it slows down enough, stop the wheel
        if (spinSpeed < 0.002) {
            isSpinning = false;
            spinBtn.disabled = false;
            calculateResult();
        } else {
            requestAnimationFrame(animate); // Keep animating
        }
    }

    animate();
});

function calculateResult() {
    const radius = canvas.width / 2;
    
    // Normalize the angle so it sits between 0 and 2*PI
    let normalizedAngle = currentAngle % (2 * Math.PI);
    
    let pointerAngle = (3 * Math.PI / 2) - normalizedAngle;
    if (pointerAngle < 0) pointerAngle += 2 * Math.PI;

    const winningIndex = Math.floor(pointerAngle / sliceAngle) % totalSlices;
    const winningNumber = rouletteNumbers[winningIndex];
    
    let color = "Red";
    if (winningNumber === 0) color = "Green";
    else if ([2,4,6,8,10,11,13,15,17,20,22,24,26,28,29,31,33,35].includes(winningNumber)) color = "Black";

    resultText.innerText = `Result: ${winningNumber} (${color})`;
}