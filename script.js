const explorer = document.querySelector(".explorer");
const createFile = document.querySelector(".CreateFile");
const createFolder = document.querySelector(".CreateFolder"); 
const tabSection = document.querySelector(".tabSection");
const codeEditor = document.querySelector(".codeEditor");
// const saveBtn = document.querySelector(".saveBtn");

const mainFolder = [];
const openTabs = [];

createFile.addEventListener("click", createFileFunction);
createFolder.addEventListener("click", createFolderFunction);

function createFileFunction(){

    let parentFolder = findSelectedParents_Child(mainFolder) || mainFolder;
    let selectedFolder = findSelected(mainFolder) || mainFolder;
    let tempInput = createTempInput(parentFolder);
    selectedFolder.showFiles = true;
    explorer.innerHTML = "";
    renderExplorer(explorer, mainFolder);

    tempInput.focus();
    let existanceTempInput = true;
    tempInput.addEventListener("keydown", (event)=>{
        if(event.key == "Enter"){
            
            if(tempInput.value !== ""){
                let fail = validName(tempInput.value, mainFolder);
                if(fail){
                    let fileContent = {
                    name: tempInput.value,
                    type: "file" ,
                    open: false,
                    active: true,
                    content: []
                    };
                    parentFolder.push(fileContent);
                }  
            }
            for(let i = 0; i < parentFolder.length; i++){
                if(parentFolder[i] instanceof HTMLInputElement){
                    parentFolder.splice(i,1);
                    break;
                }
            }
            explorer.innerHTML = "";
            renderExplorer(explorer, mainFolder);
            existanceTempInput = false;
        }
    });
    tempInput.addEventListener("blur", ()=>{
        if(existanceTempInput){
            for(let i = 0; i < parentFolder.length; i++){
                    if(parentFolder[i] instanceof HTMLInputElement){
                        parentFolder.splice(i,1);
                        break;
                    }
            }
            explorer.innerHTML = "";
            renderExplorer(explorer, mainFolder);
        }
    });
}

function createFolderFunction(){

    let parentFolder = findSelectedParents_Child(mainFolder) || mainFolder;
    let selectedFolder = findSelected(mainFolder) || mainFolder;
    
    let tempInput = createTempInput(parentFolder);
    selectedFolder.showFiles = true;
    explorer.innerHTML = "";
    renderExplorer(explorer, mainFolder);

    tempInput.focus();
    let existanceTempInput = true;

    tempInput.addEventListener("keydown", (event)=>{
        if(event.key == "Enter"){
            if(tempInput.value !== ""){
                let fail = validName(tempInput.value, mainFolder);
                if(fail){
                    let folderContent = {
                        name: tempInput.value, 
                        type: "folder",
                        showFiles: true,
                        selected: false,
                        children: []
                    };
                    parentFolder.push(folderContent);
                }
            }
            for(let i = 0; i < parentFolder.length; i++){
                if(parentFolder[i] instanceof HTMLInputElement){
                    parentFolder.splice(i,1);
                    break;
                }
            } 
            
            explorer.innerHTML = "";
            renderExplorer(explorer, mainFolder);
            existanceTempInput = false;            
        }
    });
    tempInput.addEventListener("blur", ()=>{
        if(existanceTempInput){
            for(let i = 0; i < parentFolder.length; i++){
                    if(parentFolder[i] instanceof HTMLInputElement){
                        parentFolder.splice(i,1);
                        break;
                    }
            }
            explorer.innerHTML = "";
            renderExplorer(explorer, mainFolder);
        }
    });
}

function createTempInput(parentFolder){
    let tempInput = document.createElement("input");
    tempInput.type = "text";
    tempInput.placeholder = "Enter File/Folder Name."
    tempInput.classList.add("tempInput");
    parentFolder.push(tempInput);   
    return tempInput;
}

function findSelectedParents_Child(folder){
    for(let i = 0; i < folder.length; i++){
        if(folder[i].selected){
            return folder[i].children;
        }else if(folder[i].type === "folder"){
            const result = findSelectedParents_Child(folder[i].children);
            if(result)
                return result;
        }
    }
    return ;
}

function findSelected(folder){
    for(let i = 0; i < folder.length; i++){
        if(folder[i].selected){
            return folder[i];
        }else if(folder[i].type === "folder"){
            const result = findSelected(folder[i].children);
            if(result)
                return result;
        }
    }
    return ;
}

function validName(str, searchFolder){
    for(let i = 0 ; i < searchFolder.length; i++){
        if(searchFolder[i].name === str){
            alert("Dublicate names are not allowed.")
            return false;
        }
        if(searchFolder[i].children){
            if(validName(str, searchFolder[i].children) === false){
                return false;
            }
        }
    }
    return true;
}

function renderExplorer(parent, arr){
    
    for(let i = 0; i < arr.length; i++){        
        if(arr[i].type === "folder"){
    
            let folderContainer = document.createElement("div");
            folderContainer.classList.add("folderContainer");

            let folderHead = document.createElement("div");
            folderHead.classList.add("folderHead");

            let btn = document.createElement("button");
            btn.innerHTML = "🢒";
            let folderName = document.createElement("h5");
            folderName.textContent = arr[i].name;

            folderHead.appendChild(btn);
            folderHead.appendChild(folderName);
            folderContainer.appendChild(folderHead);

            let folderChildren = document.createElement("div");
            folderChildren.classList.add("folderChildren");

            renderExplorer(folderChildren, arr[i].children);
            folderContainer.appendChild(folderChildren);

            if(!arr[i].children.length){
                arr[i].showFiles = false;
            }

            if(!arr[i].showFiles){
                folderChildren.style.display = "none";
            }else{
                btn.innerHTML = "🢓";
            }
            parent.appendChild(folderContainer);
            
            let clickTimer = null;
            folderHead.addEventListener("click",()=>{
                
                if(clickTimer) clearTimeout(clickTimer);

                clickTimer = setTimeout(()=>{
                    select(mainFolder, arr[i].name);
                    explorer.innerHTML = "";
                    renderExplorer(explorer, mainFolder);
                    clickTimer = null;
                }, 200);
            });

            folderHead.addEventListener("dblclick",()=>{
                if(clickTimer){
                    clearTimeout(clickTimer);
                    clickTimer = null;
                }
                renameFolder(arr, folderHead, i);
            });

            if(arr[i].selected){
                folderHead.classList.add("selectedFolder");
            }

            btn.addEventListener("click", (e)=>{
                    e.stopPropagation();
                    toggleFolder(arr, i);
                });

        }else if(arr[i] instanceof HTMLInputElement){
            parent.appendChild(arr[i]);
        }else{
            let fileDiv = document.createElement("div");
            let fileName = document.createElement("h5");
            fileName.textContent = arr[i].name;
            fileDiv.appendChild(fileName);
            parent.appendChild(fileDiv);
            
            if(arr[i].open && !doesExist(arr[i])){
                openTabs.push(arr[i]);
            }

            let clickTimer = null;
            
            fileDiv.addEventListener("click",()=>{
                if(clickTimer) clearTimeout(clickTimer);

                clickTimer = setTimeout(()=>{
                    arr[i].open = true;
                    if(!doesExist(arr[i])) openTabs.push(arr[i]);
                    
                    setActive(mainFolder, arr[i]);
                    
                    codeEditor.innerHTML = "";
                    displayContent(arr[i]);

                    tabSection.innerHTML = "";
                    renderTabs(openTabs);
                    
                    console.log(mainFolder);
                    
                },200);
            });
            
            fileDiv.addEventListener("dblclick", ()=>{
                if(clickTimer){
                    clearTimeout(clickTimer);
                    clickTimer = null;
                }
                renameFile(arr, fileDiv, i)
            });
        }
    }
    return;
}

function toggleFolder(arr, i){
    arr[i].showFiles = !arr[i].showFiles;
    explorer.innerHTML = "";
    renderExplorer(explorer, mainFolder);
}

function select(searchFolder, str){
    let i = 0;
    while(i < searchFolder.length){
        if(searchFolder[i].name === str){
            if(searchFolder[i].selected === true){
                searchFolder[i].selected = false;
            }else{
                searchFolder[i].selected = true;
            }
        }else{
            searchFolder[i].selected = false;
        }

        if(searchFolder[i].children){
            select(searchFolder[i].children ,str);
        }
        i++;
    }
    return;
}

function renameFolder(searchFolder, folderHead, i){
        
    let tempInput = document.createElement("input");
    tempInput.type = "text";
    tempInput.placeholder = "Enter File/Folder Name."
    tempInput.classList.add("tempInput");
    
    folderHead.innerHTML = "";
    folderHead.appendChild(tempInput);
    tempInput.focus();

    tempInput.addEventListener("keydown", (event)=>{
        if(event.key === "Enter"){
            if(validName(tempInput.value, mainFolder)){
                searchFolder[i].name = tempInput.value;
            }
            explorer.innerHTML = "";
            renderExplorer(explorer, mainFolder);
        }
    });

    tempInput.addEventListener("blur", ()=>{  
        explorer.innerHTML = "";
        renderExplorer(explorer, mainFolder);
    });

}

function renameFile(searchFolder, fileDiv, i){
    
    let tempInput = document.createElement("input");
    tempInput.type = "text";
    tempInput.placeholder = "Enter File/Folder Name."
    tempInput.classList.add("tempInput");

    fileDiv.innerHTML = "";
    fileDiv.appendChild(tempInput);
    tempInput.focus();

    tempInput.addEventListener("keydown", (event)=>{
        if(event.key === "Enter"){
            if(validName(tempInput.value, mainFolder)){
                searchFolder[i].name = tempInput.value;
            }
            explorer.innerHTML = "";
            renderExplorer(explorer, mainFolder);
        }
    });

    tempInput.addEventListener("blur", ()=>{  
        explorer.innerHTML = "";
        renderExplorer(explorer, mainFolder);
    });

}

function renderTabs(openTabs){
    for(let i = 0; i < openTabs.length; i++){
        
        let tabName = document.createElement("span");
        tabName.textContent = openTabs[i].name;

        let btn = document.createElement("button");
        btn.innerHTML = "x";

        let tabContainer =  document.createElement("div");
        tabContainer.classList.add("createdTab");
        tabContainer.appendChild(tabName);
        tabContainer.appendChild(btn);

        tabSection.appendChild(tabContainer);

        if(openTabs[i].active){
            tabContainer.classList.add("activeFile");
            console.log(tabName);
        }

        btn.addEventListener("click", (e)=>{
            e.stopPropagation();
           openTabs[i].open = false;
           if(openTabs[i].active){
            openTabs[i].active = false;
            codeEditor.innerHTML = "";
           }
            openTabs.splice(i,1);
           console.log(mainFolder);
           
           tabSection.innerHTML = "";
           return renderTabs(openTabs);
        });

        tabContainer.addEventListener("click", ()=>{
            setActive(mainFolder, openTabs[i]);

            codeEditor.innerHTML = "";
            displayContent(openTabs[i]);

            tabSection.innerHTML = "";
            renderTabs(openTabs);
        });
    }
}

function findIdx(str){
    for(let i = 0; i < openTabs.length; i++){
        if(openTabs[i].name === str){
            return i;
        }
    }
}

function doesExist(fileObj) {
    for(let i = 0; i < openTabs.length; i++){
        if(openTabs[i] === fileObj){
            return true;
        }
    }
    return false;
}

function setActive(searchFolder, currObj){
    for(let i = 0; i < searchFolder.length; i++){
        if(searchFolder[i].type === "file"){
            if(searchFolder[i] === currObj)
                currObj.active = true;
            else
                searchFolder[i].active = false;
        }else if(searchFolder[i].type === "folder"){
            setActive(searchFolder[i].children, currObj);
        }
    }
}

function displayContent(currObj){
    let fileContainer = document.createElement("div");
    fileContainer.classList.add("fileContainer");

    let textArea = document.createElement("textarea");
    textArea.placeholder = "Content will be visible here.";
    textArea.classList.add("fileContent");
    textArea.value = currObj.content;

    let saveBtn = document.createElement("button");
    saveBtn.textContent = "Save";
    saveBtn.classList.add("saveBtn");

    fileContainer.appendChild(textArea);
    fileContainer.appendChild(saveBtn);
    codeEditor.appendChild(fileContainer);

    saveBtn.addEventListener("click", ()=>{ 
        currObj.content = textArea.value;
        let alertDiv = document.createElement("div");
        alertDiv.classList.add("alertDiv");
        alertDiv.textContent = "File Content saved";
        codeEditor.appendChild(alertDiv);
        setTimeout(()=>{
            alertDiv.remove();
        },1000);
    });
}

