let age: number = 25;

let arr: number[] = [1, 2, 3, 4];
console.log(arr);

interface User{
    name: string;
    id: number;
}

class userAccount{
    name: string;
    id: number;
    
    constructor(name:string,id:number){
        this.name=name;
        this.id=id;
    }
}

const user : User = new userAccount("Rounik",25);
console.log(typeof(user));