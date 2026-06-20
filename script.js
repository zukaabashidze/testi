const AIRTABLE_PAT = "pataLE2syNqac6KUU.de3250ccd56d73105203a93d99b571c5d68f5c9115996abdc5e2892d3cddfe72";
const BASE_ID = "appWRZnpxUuPDTr1S";
const TABLE_NAME = "Aestetic Centre";
// აი აქ არის შენი Google Sheet-ის ლინკი
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwMCiihpB802mDFN_0cNWDh9_7oP_9YilahiIdpfx6eRxG4P4bv0y4RKoL35m1yufs3/exec";

document.addEventListener("DOMContentLoaded", async () => {
  // Airtable-ის ჩატვირთვა
  try {
    const url = `https://api.airtable.com/v0/${BASE_ID}/${encodeURIComponent(TABLE_NAME)}?view=Grid%20view`;
    const response = await fetch(url, { headers: { Authorization: `Bearer ${AIRTABLE_PAT}` } });
    const data = await response.json();
    if (data.records) {
      data.records.forEach(record => {
        const key = record.fields.key ? record.fields.key.trim() : null;
        const value = record.fields.value;
        if (key && value !== undefined) {
          const elements = document.querySelectorAll(`[data-key="${key}"]`);
          elements.forEach(el => {
            if (el.tagName === "OPTION") el.setAttribute("data-price", value);
            else el.innerHTML = value;
          });
        }
      });
    }
  } catch (error) { console.error("Airtable error:", error); }

  // ფორმის გაგზავნა Google Sheets-ში
  const form = document.getElementById("appointmentForm");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      
      const data = {
        name: document.getElementById("clientName").value,
        phone: document.getElementById("clientPhone").value,
        appDate: document.getElementById("appointmentDate").value,
        procedure: document.getElementById("procedureSelect").options[document.getElementById("procedureSelect").selectedIndex].text,
        price: document.getElementById("procedureSelect").options[document.getElementById("procedureSelect").selectedIndex].getAttribute("data-price"),
        msg: document.getElementById("clientMessage").value
      };

      try {
        const response = await fetch(GOOGLE_SCRIPT_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data)
        });

        const result = await response.json();
        if (result.status === "success") {
          alert("✅ ჯავშანი წარმატებით დაფიქსირდა!");
          form.reset();
          document.getElementById("priceDisplayGroup").style.display = 'none';
        } else {
          alert("შეცდომა სერვერზე!");
        }
      } catch (err) {
        alert("კავშირის შეცდომა!");
      }
    });
  }
});