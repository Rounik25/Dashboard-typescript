async function fetchData(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error("error in responses");
    }
    const data = await response.json();
    return data;
}
var companyName = "";
var dataFiltered = [];
var filters = [];
async function makeTableHeader(jsonData) {
    let tableHeader = document.getElementById('table-header');
    let totalQues = jsonData["survey"]["questions"].length;
    let name = document.createElement('div');
    name.classList.add('header-name');
    name.classList.add("table-cell");
    name.classList.add('header-cell');
    name.innerText = "NAME";
    tableHeader?.appendChild(name);
    let email = document.createElement('div');
    email.classList.add('header-email');
    email.classList.add("table-cell");
    email.classList.add('header-cell');
    email.innerText = "EMAIL";
    tableHeader?.appendChild(email);
    let country = document.createElement('div');
    country.classList.add('header-country');
    country.classList.add("table-cell");
    country.innerText = "COUNTRY";
    country.classList.add('header-cell');
    tableHeader?.appendChild(country);
    let date = document.createElement('div');
    date.classList.add('header-date');
    date.classList.add("table-cell");
    date.innerText = "DATE";
    date.classList.add('header-cell');
    tableHeader?.appendChild(date);
    for (var i = 0; i < totalQues; i++) {
        let ques = document.createElement('div');
        ques.classList.add('header-ques');
        ques.classList.add("table-cell");
        ques.classList.add('header-cell');
        ques.innerText = `Q${i + 1} RATING`;
        tableHeader?.appendChild(ques);
    }
    let avg = document.createElement('div');
    avg.classList.add('header-avg');
    avg.classList.add("table-cell");
    avg.classList.add('header-cell');
    avg.innerText = `AVG RATING`;
    tableHeader?.appendChild(avg);
}
async function filterOnce() {
    const jsonData = await fetchData('data_new.json');
    await makeTableHeader(jsonData);
    await createFilter(jsonData);
    await updateSurveyName(jsonData);
    await updateGlobal(jsonData);
}
filterOnce();
async function createFilter(jsonData) {
    let filterParam = jsonData["filter"];
    let paramData = jsonData["responses"];
    let paramValues = [];
    paramValues = paramData.map(item => item[filterParam]);
    const setFilter = new Set(paramValues);
    const filterArr = [...setFilter];
    await createListner(filterArr);
}
async function createListner(filterArr) {
    let filter = document.getElementById('filter');
    filterArr.sort();
    for (var i = 0; i < filterArr.length; i++) {
        let val = filterArr[i];
        if (val == undefined)
            continue;
        filters.push(val);
        let parent = document.createElement('div');
        let filterVal = document.createElement('input');
        let label = document.createElement('label');
        filterVal.type = 'checkbox';
        filterVal.name = 'filter';
        filterVal.id = val.toString();
        filterVal.value = val.toString();
        filterVal.classList.add('filter-value');
        filterVal.checked = true;
        label.appendChild(filterVal);
        label.appendChild(document.createTextNode(`${val}`));
        parent.appendChild(label);
        filter?.appendChild(parent);
        filterVal.addEventListener('change', () => {
            if (filters?.includes(val)) {
                filters = filters?.filter(item => item != val);
            }
            else {
                filters?.push(val);
            }
            filterData();
        });
    }
}
async function updateSurveyName(jsonData) {
    const appTitle = document.getElementById('app-title');
    if (appTitle == null || appTitle == undefined) {
        return;
    }
    appTitle.innerText = "SURVEY ANALYZER | " + jsonData["survey"]["survey_name"];
}
async function filterData() {
    const jsonData = await fetchData('data_new.json');
    if (!jsonData) {
        console.error("No data returned");
        return;
    }
    const responses = jsonData['responses'];
    dataFiltered = [];
    const filterCol = jsonData.filter;
    for (const r of responses) {
        if (!filters.includes(r[filterCol])) {
            dataFiltered.push(r);
        }
    }
    await update(jsonData);
}
filterData();
async function updateGlobal(jsonData) {
    companyName = jsonData["company_name"];
    const company = document.getElementById('company-name');
    if (company == null) {
        return;
    }
    company.innerText = companyName;
    const date = document.getElementById('date');
    let open = jsonData['survey']["open_date"];
    let close = jsonData['survey']['close_date'];
    if (date == null) {
        return;
    }
    date.innerHTML = `Opening Date: ${open} <br> Closing Date: ${close}`;
    let totalRes = jsonData["responses"].length;
    const responseDiv = document.getElementById('response');
    if (responseDiv == null) {
        return;
    }
    responseDiv.innerText = `${totalRes}`;
    let nameSurvey = jsonData["survey"]["survey_name"];
    const surveyNameDiv = document.getElementById('Survey-Name');
    if (surveyNameDiv == null) {
        return;
    }
    surveyNameDiv.innerText = nameSurvey;
    await updateRatings(jsonData);
    await updateQuesRatings(jsonData);
}
async function updateRatings(jsonData) {
    let data = jsonData["responses"];
    if (data.length > 0) {
        let total = 0;
        let count1 = 0;
        let count2 = 0;
        let count3 = 0;
        let count4 = 0;
        let count5 = 0;
        const totalQues = jsonData["survey"]["questions"].length;
        for (var i = 0; i < data.length; i++) {
            for (var q = 0; q < totalQues; q++) {
                let quesRepArr = data[i]?.response;
                if (!quesRepArr) {
                    return;
                }
                let currentArr = quesRepArr[q];
                if (!currentArr) {
                    return;
                }
                let rat = currentArr.rating;
                switch (rat) {
                    case 1:
                        count1++;
                        break;
                    case 2:
                        count2++;
                        break;
                    case 3:
                        count3++;
                        break;
                    case 4:
                        count4++;
                        break;
                    case 5:
                        count5++;
                        break;
                }
                total += rat;
            }
        }
        let overallRating = total / (data.length * totalQues);
        let ratingDiv = document.getElementById('ratings');
        if (!ratingDiv) {
            return;
        }
        ratingDiv.innerHTML = `<p>${overallRating.toFixed(2)}/5 </p>`;
        let titleDiv = document.createElement('div');
        titleDiv.classList.add("kpi-heading");
        titleDiv.innerText = "OVERALL RATING";
        ratingDiv.appendChild(titleDiv);
        if (!document) {
            return;
        }
        const canvas = document.getElementById('myBarChart');
        if (!canvas)
            return;
        const ctx = canvas.getContext('2d');
        if (!ctx)
            return;
        const myChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['1', '2', '3', '4', '5'],
                datasets: [{
                        label: '# of ratings',
                        data: [count1, count2, count3, count4, count5],
                        borderWidth: 1,
                        backgroundColor: [
                            '#ff4d4d',
                            '#ff944d',
                            '#ffd11a',
                            '#66cc66',
                            '#2ecc71'
                        ],
                    }]
            },
            options: {
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Number of Ratings'
                        }
                    }
                }
            }
        });
    }
}
async function update(jsonData) {
    await updateTable(jsonData);
}
async function updateQuesRatings(jsonData) {
    let totalQues = jsonData["survey"]["questions"].length;
    const answer = document.getElementById('answers');
    for (var i = 0; i < totalQues; i++) {
        const parent = document.createElement('div');
        let quesText = jsonData?.survey?.questions[i]?.text;
        const ques = document.createElement('div');
        if (!quesText) {
            return;
        }
        ques.innerText = quesText;
        ques.classList.add('question-text');
        let quesRes = jsonData["responses"];
        let totalRating = 0;
        for (var j = 0; j < quesRes.length; j++) {
            let quesArr = quesRes[j]?.response[i]?.rating;
            if (!quesArr)
                return;
            totalRating += quesArr;
        }
        let avgScore = totalRating / quesRes.length;
        const questionRating = document.createElement('div');
        questionRating.classList.add('question-rating');
        questionRating.innerText = `AVG Rating: ${avgScore}`;
        parent.classList.add('question-container');
        parent.appendChild(ques);
        parent.appendChild(questionRating);
        answer?.appendChild(parent);
    }
}
async function updateTable(jsonData) {
    let table = document.getElementById("data-table");
    let fullData = jsonData["responses"];
    let displayData;
    if (dataFiltered.length == 0) {
        displayData = fullData;
    }
    else {
        displayData = fullData.filter(item => !dataFiltered.includes(item));
    }
    let totalQues = jsonData["survey"]["questions"].length;
    let tableRows = document.getElementById('table-rows');
    if (!tableRows)
        return;
    tableRows.innerHTML = "";
    for (var item = 0; item < displayData.length; item++) {
        let entry = displayData[item];
        let row = document.createElement('div');
        row.classList.add('table-row');
        if (!entry)
            return;
        let name = document.createElement('div');
        name.classList.add('table-name');
        name.classList.add("table-cell");
        name.innerText = entry["name"];
        row.appendChild(name);
        let email = document.createElement('div');
        email.classList.add('table-email');
        email.classList.add("table-cell");
        email.innerText = entry["email"];
        row.appendChild(email);
        let country = document.createElement('div');
        country.classList.add('table-country');
        country.classList.add("table-cell");
        country.innerText = entry["country"];
        row.appendChild(country);
        let date = document.createElement('div');
        date.classList.add('table-date');
        date.classList.add("table-cell");
        const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
        let currMonth = entry["date"].slice(5, 7);
        let formatedDate = "";
        formatedDate = formatedDate + month[parseInt(currMonth) - 1] + " " + parseInt(entry["date"].slice(8, 10)) + ",";
        date.innerText = formatedDate;
        row.appendChild(date);
        let total = 0;
        for (var i = 0; i < totalQues; i++) {
            let ques = document.createElement('div');
            ques.classList.add('table-ques');
            ques.classList.add("table-cell");
            let rat = entry.response[i]?.rating;
            if (!rat)
                return;
            ques.innerText = rat.toString();
            row.appendChild(ques);
            total += rat;
        }
        total = total / totalQues;
        let avg = document.createElement('div');
        avg.classList.add('table-avg');
        avg.classList.add("table-cell");
        avg.innerText = total.toFixed(1);
        row.appendChild(avg);
        tableRows.appendChild(row);
    }
}
export {};
//# sourceMappingURL=dashboard.js.map