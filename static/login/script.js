const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const registerButton = document.getElementById("register-button");
const errorMessage = document.getElementById("error-message");
const submitButton = document.getElementById("submit-button");

submitButton.addEventListener("click", login);

async function login() {
    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    //Tarkistaa onko kaikki kentät täytetty
    if (!username || !password) {
        errorMessage.textContent = "Täytä kaikki kentät";
        return;
    }

    //lähettä pyynnö
    try {
        const url = "/api/login";
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ username, password }),
        });
        const data = await response.json();

        //Jos ok, piirtää viestin ja ohjaa etusivulle
        if (data.success) {
            localStorage.setItem("username", username);
            errorMessage.style.color = "green";
            errorMessage.textContent = data.message;
            setTimeout(() => {
                window.location.href = "/";
            }, 1000);

            //Jos ei ok, näyttää virheilmoituksen
        } else {
            errorMessage.style.color = "red";
            errorMessage.textContent = data.message;
        }
        //jos pyyntöö kusee
    } catch (error) {
        errorMessage.style.color = "red";
        errorMessage.textContent = "An error occurred. Please try again.";
        console.error("Error:", error);
    }
}

registerButton.addEventListener("click", register);

async function register() {
    console.log("Register button clicked");

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    // Tarkistaa, onko kaikki kentät täytetty
    if (!username || !password) {
        errorMessage.textContent = "Täytä kaikki kentät";
        return;
    }

    // Lähetää pyyntö
    try {
        const url = "/api/register";
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ username, password }),
        });
        const data = await response.json();

        // Jos ok, näyttää viestin
        if (data.success) {
            errorMessage.style.color = "green";
            errorMessage.textContent = data.message;
            localStorage.setItem("username", username);
            setTimeout(() => {
                window.location.href = "/";
            }, 1000);

            // Jos ei ok, näyttää virheilmoituksen
        } else {
            errorMessage.style.color = "red";
            errorMessage.textContent = data.message;
        }
        // Jos error
    } catch (error) {
        errorMessage.style.color = "red";
        errorMessage.textContent = "An error occurred. Please try again.";
        console.error("Error:", error);
    }
}
