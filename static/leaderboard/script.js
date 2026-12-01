async function loadLeaderboard() {
    const response = await fetch("/api/leaderboard");
    const players = await response.json();
    
    const tbody = document.getElementById("leaderboard-body");
    tbody.innerHTML = "";

    players.slice(0, 10).forEach((player, index) => {
        const row = document.createElement("tr");
        row.innerHTML = `
        <td>${index + 1}</td>
        <td>${player.name}</td>
        <td>${player.score}</td>
        `;
        tbody.appendChild(row);
    })
}

document.addEventListener("DOMContentLoaded", loadLeaderboard);
