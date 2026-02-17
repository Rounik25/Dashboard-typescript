declare var Chart: any;

// creating interface to store data.

// interface to store surevy>>questions object
interface question{
    id : string;
    text : string;
    scale_min : number;
    scale_max : number;
}

//interface to store responses object
interface resp{
    name: string;
    email: string;
    country: string;
    date: string;
    q1_rating: number;
    q2_rating: number;
    q3_rating: number;
    response: quesRep[];
}

// interface to store responses object >> response object
interface quesRep{
    id: string;
    rating: number;
}


// interface to store survey object
interface serv{
    survey_name : string;
    open_date : string;
    close_date : string;
    questions : question[];
}

//final interface of data
interface jsonDatafetched{
    company_name : string;
    survey : serv;
    filter : string;
    distribution_list_total : number;
    responses : resp[];
}

//function to fetch the data from json file.
async function fetchData(url : string): Promise <jsonDatafetched> {
    const response=await fetch(url);
    
    if (!response.ok){
        throw new Error("error in responses");
    }
    
    const data= await response.json();

    // return the data in the data_new.json file
    return data as jsonDatafetched;
    
}


//initialize global variables for future use.
var companyName : string = "";
var dataFiltered : resp[]=[];
var filters : (string | number | quesRep[])[]=[];


//function to create table headers for table in dashboard
async function makeTableHeader (jsonData : jsonDatafetched){
    let tableHeader = document.getElementById('table-header');
    let totalQues=jsonData["survey"]["questions"].length;

    // creating each column headers based on the data

    let name=document.createElement('div');
    name.classList.add('header-name');
    name.classList.add("table-cell");
    name.classList.add('header-cell');
    name.innerText="NAME";
    tableHeader?.appendChild(name);
    
    let email=document.createElement('div');
    email.classList.add('header-email');
    email.classList.add("table-cell");
    email.classList.add('header-cell');
    email.innerText="EMAIL";
    tableHeader?.appendChild(email);
    
    let country=document.createElement('div');
    country.classList.add('header-country');
    country.classList.add("table-cell");
    country.innerText="COUNTRY";
    country.classList.add('header-cell');
    tableHeader?.appendChild(country);
    
    let date=document.createElement('div');
    date.classList.add('header-date');
    date.classList.add("table-cell");
    date.innerText="DATE";
    date.classList.add('header-cell');
    tableHeader?.appendChild(date);

    // created loop to add questions column
    for (var i=0;i<totalQues;i++){
        let ques=document.createElement('div');
        ques.classList.add('header-ques');
        ques.classList.add("table-cell");
        ques.classList.add('header-cell');
        ques.innerText=`Q${i+1} RATING`;
        tableHeader?.appendChild(ques);
    }
    let avg=document.createElement('div');
    avg.classList.add('header-avg');
    avg.classList.add("table-cell");
    avg.classList.add('header-cell');
    avg.innerText=`AVG RATING`;
    tableHeader?.appendChild(avg);
}

// created function that calls functions that are needed to be updated once when page loads
async function filterOnce() {
    const jsonData : jsonDatafetched = await fetchData('data_new.json');
    await makeTableHeader(jsonData);
    await createFilter(jsonData);
    await updateSurveyName(jsonData);
    await updateGlobal(jsonData);
}

filterOnce();

// Function to find all the unique values in filter div
async function createFilter(jsonData:jsonDatafetched) {
    let filterParam : string = jsonData["filter"];
    let paramData : resp[] = jsonData["responses"];
    let paramValues : (string | number | quesRep[])[]=[];
    paramValues = paramData.map(item => item[filterParam as keyof resp]);
    const setFilter = new Set(paramValues);
    const filterArr = [...setFilter];
    // call function to create checkbox and listners for each checkbox in filter
    await createListner(filterArr);
}


// function to create checkbox and  event listner for each checkbox in filter div
async function createListner(filterArr: (string | number | quesRep[])[]) {
    let filter = document.getElementById('filter');
    filterArr.sort();
    for (var i=0; i<filterArr.length; i++){
        let val=filterArr[i];
        if (val==undefined) continue;
        filters.push(val);
        let parent=document.createElement('div');
        let filterVal=document.createElement('input');
        let label=document.createElement('label');
        filterVal.type='checkbox';
        filterVal.name='filter';
        filterVal.id=val.toString();
        filterVal.value=val.toString();
        filterVal.classList.add('filter-value');
        filterVal.checked=true;
        label.appendChild(filterVal);
        label.appendChild(document.createTextNode(`${val}`));
        parent.appendChild(label);
        filter?.appendChild(parent);
        // creating eventlistner for the filter checkbox added
        filterVal.addEventListener('change',()=>{
            if (filters?.includes(val)){
                filters=filters?.filter(item=>item!=val);
            }
            else{
                filters?.push(val);
            }
            filterData();
        })

    }
}


// function to update the survey name based on data_new.json
async function updateSurveyName(jsonData : jsonDatafetched){
    const appTitle=document.getElementById('app-title');
    if (appTitle==null || appTitle==undefined){
        return;
    }
    appTitle.innerText="SURVEY ANALYZER | "+jsonData["survey"]["survey_name"];
}


// funciton to filter data based on the filter selected/remove by user
async function filterData() {
    const jsonData = await fetchData('data_new.json');

    if (!jsonData) {
        console.error("No data returned");
        return;
    }

    const responses: resp[] = jsonData['responses'];

    
    dataFiltered = [];
    
    const filterCol = jsonData.filter as keyof resp;
    
    for (const r of responses) {
        if (!filters.includes(r[filterCol])) {
            dataFiltered.push(r);
        }
    }

    // call function to update the values in dashboard based on new filter selected values
    await update(jsonData);
}

filterData();


// function to update global values in dashboard that do not need recalculation if filter changes
async function updateGlobal(jsonData:jsonDatafetched) {
    companyName=jsonData["company_name"];
    const company=document.getElementById('company-name');
    if (company==null){
        return;
    }
    company.innerText=companyName;
    const date=document.getElementById('date');
    let open=jsonData['survey']["open_date"];
    let close=jsonData['survey']['close_date'];
    if (date==null){
        return;
    }
    date.innerHTML=`Opening Date: ${open} <br> Closing Date: ${close}`;
    let totalRes=jsonData["responses"].length;
    const responseDiv=document.getElementById('response')
    if (responseDiv==null){
        return;
    }
    responseDiv.innerText=`${totalRes}`;
    let nameSurvey=jsonData["survey"]["survey_name"];
    const surveyNameDiv=document.getElementById('Survey-Name')
    if (surveyNameDiv==null){
        return;
    }
    surveyNameDiv.innerText=nameSurvey;
    
    // seperate functions to calculate and update ratings
    await updateRatings(jsonData);
    await updateQuesRatings(jsonData);

}


// Update the data in ratings KPI and create chart
async function updateRatings(jsonData:jsonDatafetched) {
    let data : resp[] =jsonData["responses"];
    
    if (data.length>0){
        let total : number =0;
        let count1 : number =0;
        let count2 : number =0;
        let count3 : number =0;
        let count4 : number =0;
        let count5 : number =0;
        const totalQues : number=jsonData["survey"]["questions"].length;
        for (var i=0;i<data.length;i++){
            for (var q=0;q<totalQues;q++){
                let quesRepArr=data[i]?.response;
                if (!quesRepArr){
                    return;
                }        
                let currentArr=quesRepArr[q];
                if (!currentArr){
                    return;
                }
                let rat : number = currentArr.rating;
                switch (rat){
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
                total+=rat;
            }
        }
        let overallRating=total/(data.length*totalQues);
        let ratingDiv=document.getElementById('ratings');
        if (!ratingDiv){
            return;
        }
        ratingDiv.innerHTML=`<p>${overallRating.toFixed(2)}/5 </p>`
        let titleDiv=document.createElement('div');
        titleDiv.classList.add("kpi-heading");
        titleDiv.innerText="OVERALL RATING";
        ratingDiv.appendChild(titleDiv);

        if (!document){
            return;
        }

        const canvas = document.getElementById('myBarChart') as HTMLCanvasElement | null;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const myChart = new Chart(ctx, {
            type: 'bar',
            data: {
            labels: ['1', '2', '3', '4', '5'],
            datasets: [{
                label: '# of ratings',
                data: [count1, count2, count3, count4, count5],
                borderWidth: 1,
                backgroundColor: [
                '#ff4d4d',  // 1 star - red
                '#ff944d',  // 2 stars - orange
                '#ffd11a',  // 3 stars - yellow
                '#66cc66',  // 4 stars - light green
                '#2ecc71'   // 5 stars - green
                ],
            }]
            },
            options: {
            scales: {
                y: {
                beginAtZero: true,
                title :{
                    display: true,
                    text: 'Number of Ratings'
                }
                }
            }
            }
        });
    }
    
}


// function that calls updateTable to update the table values whenever there is change in filter
async function update(jsonData:jsonDatafetched) {
    await updateTable(jsonData);
}

// funciton to update the questions rating
async function updateQuesRatings(jsonData:jsonDatafetched) {
    let totalQues=jsonData["survey"]["questions"].length;
    const  answer=document.getElementById('answers');
    for (var i=0;i<totalQues;i++){
        const parent=document.createElement('div');
        let quesText=jsonData?.survey?.questions[i]?.text;
        const ques=document.createElement('div');
        if (!quesText){ return; }
        ques.innerText=quesText;
        ques.classList.add('question-text');
        let quesRes=jsonData["responses"];
        let totalRating=0;
        for (var j=0;j<quesRes.length;j++){
            let quesArr=quesRes[j]?.response[i]?.rating;
            if (!quesArr) return;
            totalRating+=quesArr;
        }
        let avgScore=totalRating/quesRes.length
        const questionRating=document.createElement('div');
        questionRating.classList.add('question-rating');
        questionRating.innerText=`AVG Rating: ${avgScore}`;
        parent.classList.add('question-container');
        parent.appendChild(ques);
        parent.appendChild(questionRating);
        answer?.appendChild(parent);
    }
}


// function to update the table rows
async function updateTable(jsonData:jsonDatafetched) {
    let table=document.getElementById("data-table");
    let fullData=jsonData["responses"];
    let displayData;
    if (dataFiltered.length==0){
        displayData=fullData;
    }
    else{
        displayData=fullData.filter(item=>!dataFiltered.includes(item));
    }
    let totalQues=jsonData["survey"]["questions"].length;
    let tableRows=document.getElementById('table-rows');
    if (!tableRows) return;
    tableRows.innerHTML="";
    
    for (var item=0;item<displayData.length;item++){
        let entry=displayData[item];
        let row=document.createElement('div');
        row.classList.add('table-row');
        if (!entry) return;
        let name=document.createElement('div');
        name.classList.add('table-name');
        name.classList.add("table-cell");
        name.innerText=entry["name"];
        row.appendChild(name);

        let email=document.createElement('div');
        email.classList.add('table-email');
        email.classList.add("table-cell");
        email.innerText=entry["email"];
        row.appendChild(email);

        let country=document.createElement('div');
        country.classList.add('table-country');
        country.classList.add("table-cell");
        country.innerText=entry["country"];
        row.appendChild(country);
        
        let date=document.createElement('div');
        date.classList.add('table-date');
        date.classList.add("table-cell");
        const month=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sept','Oct','Nov','Dec'];
        let currMonth=entry["date"].slice(5,7);
        let formatedDate="";
        formatedDate=formatedDate+month[parseInt(currMonth)-1]+" "+parseInt(entry["date"].slice(8,10))+",";
        date.innerText=formatedDate;
        row.appendChild(date);
        
        let total=0;
        for (var i=0;i<totalQues;i++){
            let ques=document.createElement('div');
            ques.classList.add('table-ques');
            ques.classList.add("table-cell");
            let rat=entry.response[i]?.rating;
            if (!rat) return;
            ques.innerText=rat.toString();
            row.appendChild(ques);
            total+=rat;
        }
        total=total/totalQues;
        let avg=document.createElement('div');
        avg.classList.add('table-avg');
        avg.classList.add("table-cell");
        avg.innerText=total.toFixed(1);
        row.appendChild(avg);
        
        
        tableRows.appendChild(row);

    }
}