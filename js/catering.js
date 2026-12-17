
 


const cateringYear = document.getElementById("cateringYear");

if (cateringYear) {
    cateringYear.textContent = new Date().getFullYear();
}



const eventDate = document.getElementById("eventDate");

if (eventDate) {
    const today = new Date();
    const localToday = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    );

    eventDate.min = localToday.toISOString().split("T")[0];
}



const cateringForm = document.getElementById("cateringForm");
const formStatus = document.getElementById("formStatus");

if (cateringForm) {
    cateringForm.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!cateringForm.checkValidity()) {
            cateringForm.reportValidity();
            return;
        }

        if (formStatus) {
            formStatus.textContent =
                "Your details are ready. The inquiry form needs to be connected to your email or backend before it can send your request.";
        }
    });
}
