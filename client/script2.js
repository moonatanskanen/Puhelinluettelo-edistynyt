(loadPage = () => {
  fetch("http://localhost:3000/items")
    .then((res) => res.json())
    .then((data) => {
      displayUser(data);
    });
})();
const userDisplay = document.querySelector(".table");
displayUser = (data) => {
  userDisplay.innerHTML = `
    <thead>
    <tr>
      <th>Id</th>
      <th>Nimi</th>
      <th>Puhelin</th>
      <th>Poista</th>
      <th>Muokkaa</th>
    </tr>
    </thead>
     
    `;
  displayRow(data);
};

displayRow = (data) => {
  data.forEach((user) => {
    userDisplay.innerHTML += `
      <tbody>
      <tr>
  
          <td>${user.id}</td>
          <td>${user.nimi}</td>
          <td>${user.puhelin}</td>
          <td><input type="button" onClick="removeRow(${user.id})" value="x"/></td>
          <td><input type="button" onClick="changeNumber(${user.id})" value="Muokkaa"/></td>
      </tr>
      </tbody>
   
  `;
  }); // Muokkaa nappia painamalla siirrytään changeNumber metodiin, joka tuo muokattavan henkilön tiedot tekstikenttään, johon numeroa voi sitten muokata
};

removeRow = async (id) => {
  console.log(id);
  // Simple DELETE request with fetch
  let polku = "http://localhost:3000/items/" + id;
  await fetch(polku, { method: "DELETE" }).then(() =>
    console.log("Poisto onnistui"),
  );
  window.location.reload(); //ladataan ikkuna uudelleen
};

//tässä on funktio joka muuttaa halutun henkilön numeron
changeNumber = async (id) => {
  const response = await fetch("http://localhost:3000/items/" + id); //hakee tiedot serveriltä
  const user = await response.json();

  document.querySelector('input[name="nimi"]').value = user.nimi;
  document.querySelector('input[name="puhelin"]').value = user.puhelin; //hakee henkilön nimen ja puhelinnumeron taulukosta

  document.getElementById("editId").value = id; //tallennetaan editoitavana oleva editID = id
};

const saveEditBtn = document.getElementById("saveEditBtn"); //tallennamuokkaus napin tiedot

saveEditBtn.addEventListener("click", async () => {
  const id = document.getElementById("editId").value; //napin painalluksella haetaan muokattavan henkilön tiedot

  if (!id) {
    alert("Valitse ensin muokattava henkilö!"); //jos nappia yrittää painaa ennen kuin henkilöä on valittu, siitä tulee ilmoitus
    return;
  }

  const nimi = document.querySelector('input[name="nimi"]').value;
  const puhelin = document.querySelector('input[name="puhelin"]').value; //otetaan muokattavan henkilön tiedot

  await fetch("http://localhost:3000/items/" + id, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ nimi, puhelin }),
  }); //tallennetaan muokatut tiedot PUT toiminnolla

  document.getElementById("editId").value = ""; //vaihdetaan editId taas tyhjäksi, jotta sivu tietää, että muokattavaksi valittuna ei ole tällä hetkellä ketään
  exampleForm.reset(); //palautetaan form aikaisempaan olomuotoon, jossa tekstikentissä ei ole tekstiä
  await loadPage(); //ladataan sivu uudestaan, jotta muutokset tulevat näkyviin
});

/**
 * Helper function for POSTing data as JSON with fetch.
 *
 * @param {Object} options
 * @param {string} options.url - URL to POST data to
 * @param {FormData} options.formData - `FormData` instance
 * @return {Object} - Response body from URL that was POSTed to
 */
async function postFormDataAsJson({ url, formData }) {
  const plainFormData = Object.fromEntries(formData.entries());
  const formDataJsonString = JSON.stringify(plainFormData);

  const fetchOptions = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: formDataJsonString,
  };

  const response = await fetch(url, fetchOptions);

  if (!response.ok) {
    const errorMessage = await response.text();
    throw new Error(errorMessage);
  }

  return response.json();
}

/**
 * Event handler for a form submit event.
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/submit_event
 *
 * @param {SubmitEvent} event
 */
async function handleFormSubmit(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const url = form.action;

  try {
    const formData = new FormData(form);

    const responseData = await postFormDataAsJson({ url, formData });
    await loadPage(); //päivitetään taulukkoon

    console.log({ responseData });
  } catch (error) {
    console.error(error);
  }
}

const exampleForm = document.getElementById("puhelintieto_lomake");
exampleForm.addEventListener("submit", handleFormSubmit);
