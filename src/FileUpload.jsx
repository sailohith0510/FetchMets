import React, { useState } from "react";
import * as XLSX from "xlsx";
import "./excelUpload.css";

const FileUpload = () => {
  const [topsSheet, setTopsSheet] = useState("");
  const [components, setComponents] = useState("");
  const [fileName,setFileName] = useState({topsheet:"",
    components:""
  })
  const [topType,setTopType]=useState({
    type:"",
    positive:false,
    Negative:false
  })

  const handleTopsFile =(e)=>{

    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: "array" });
      const worksheet=workbook.Sheets[workbook.SheetNames[0]];
      setTopsSheet(worksheet)
      setFileName((prev) => ({
  ...prev,
  topsheet: file.name
}));
    }
    reader.readAsArrayBuffer(file);
  }

 const handleComponents=(com)=>{
   
    setComponents(com)
 }


  const handleProcess =()=>{

     if (!topsSheet ) {
      alert("Please upload Tops sheet!");
      return;
    }
    if (!components ) {
      alert("Please enter the components");
      return;
    }
    const JiraSheet =XLSX.utils.sheet_to_json(topsSheet);
    let filteredRows=[];
    const topComponents=components.split("\n").map(line=>line).filter(line=>line!=="");
    if(topType.type==="JCL"){
       filteredRows=JiraSheet.filter(row=>
        topComponents.includes(row["Summary"].trim().substring(0,8))).map(row =>({

        "Component":row["Summary"].trim().substring(0,8),
        "Issue key":row["Issue key"],
        "Test Repository Path":row["Custom field (Test Repository Path)"],
        "Summary":row["Summary"].trim()
      }))
    }


    else if(topType.type==="CICS"){

      filteredRows=JiraSheet.filter(row=>
        topComponents.includes(row["Summary"].trim().substring(0,4))  &&
        !row["Summary"].trim().toLowerCase().includes("proxy"))
        .map(row =>{

          return {
        "Component":row["Summary"].trim().substring(0,4),
        "Issue key":row["Issue key"],
        "Test Repository Path":row["Custom field (Test Repository Path)"],
        "Summary":row["Summary"].trim()
        }})

      if(topType.positive===true && topType.Negative===false){

        filteredRows=filteredRows.filter(row=>
          row["Test Repository Path"].toLowerCase().includes("positive"))

      }
      else if(topType.positive===false && topType.Negative===true){

        filteredRows=filteredRows.filter(row=>
          row["Test Repository Path"].toLowerCase().includes("negative")
        )

      }

    }
    else if(topType.type==="Java Proxy"){

      filteredRows=JiraSheet.filter(row=>
        topComponents.includes(row["Summary"].trim().substring(0,4))  &&
        row["Summary"].trim().toLowerCase().includes("proxy"))
        .map(row =>{

          return {
        "Component":row["Summary"].trim().substring(0,4),
        "Issue key":row["Issue key"],
        "Test Repository Path":row["Custom field (Test Repository Path)"],
        "Summary":row["Summary"].trim()
        }})

       

      if(topType.positive===true && topType.Negative===false){

        filteredRows=filteredRows.filter(row=>
          row["Test Repository Path"].toLowerCase().includes("positive"))

      }
      else if(topType.positive===false && topType.Negative===true){

        filteredRows=filteredRows.filter(row=>
          row["Test Repository Path"].toLowerCase().includes("negative")
        )

      }
      console.log(filteredRows);

    }
    else if(topType.type==="GUI"){

      filteredRows=JiraSheet.filter(row=>{
        
        const summary = row["Summary"].trim();
        const firstPart = summary.substring(0, 8);
        const checkPart = firstPart.includes("_") ? summary.substring(9, 17) : firstPart;
        return topComponents.includes(checkPart)})
        .map(row =>{  
        
        const summary = row["Summary"].trim();
        const firstPart = summary.substring(0, 8);
        const checkPart = firstPart.includes("_") ? summary.substring(9, 17) : firstPart;
        return {
        "component":checkPart,
        "Issue key":row["Issue key"],
        "Test Repository Path":row["Custom field (Test Repository Path)"],
        "Summary":row["Summary"].trim()
        }})
      

      if(topType.positive===true && topType.Negative===false){

        filteredRows=filteredRows.filter(row=>
          row["Test Repository Path"].toLowerCase().includes("positive"))

      }
      else if(topType.positive===false && topType.Negative===true){

        filteredRows=filteredRows.filter(row=>
          row["Test Repository Path"].toLowerCase().includes("negative")
        )
       }
    }

      const newSheet = XLSX.utils.json_to_sheet(filteredRows);
      const newWorkbooK = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(
        newWorkbooK,
        newSheet,
        "Filtered_Top_Components"
      );

      XLSX.writeFile(newWorkbooK, "Output-file.xlsx");
  }

  return (
    <div className="upload-container">
        <div>
        
       <span className="how">How to use ?
        <div className="tooltip">
          <strong>For example :</strong><br /><br />
          To get the MET's CICS components from TW3.<br /><br />
          1. Download the TC's from Jira with label = <b>"TW3_CICS"</b> and make sure
          Summary, Test Repository, and Issue key fields are present.<br /><br />
          2. Enter the components for which you require MET's in the text box and
          upload the file downloaded from Jira.<br /><br />
          3. Select the top type and click on the download button.
        </div>
      </span>
      <h2 className="title">Fetching Met's</h2>
      </div>
      
      <div className="uploads">
        <textarea type="text" 
        name="input" 
        placeholder="Enter top components"
        value={components}
        onChange={(e)=>handleComponents(e.target.value)}
        >
      </textarea>
      <label className="upload-box">
        <input
          type="file"
          accept=".xlsx, .xls"
          onChange={handleTopsFile}
          style={{ display: "none" }}
        />
        <div className="upload-icon">📁</div>
        <p className="upload-text">
          {fileName.topsheet?fileName.topsheet.substring(0,25)+"...": "Click here to upload Jira file"}
        </p>
      </label>
      
         </div>
      <div>
      <select 
       value={topType.type}
        onChange={(e) => setTopType((prev)=>({...prev,type:e.target.value}))}>
        <option value="">Select an option</option>
        <option value="JCL">JCL</option>
        <option value="CICS">CICS</option>
        <option value="GUI">GUI</option>
        <option value="Java Proxy">JAVA PROXY</option>
      </select>
      {topType.type!=="JCL" && topType.type!==""   &&
      <>
      <label>
      <input 
        className="checkbox-label"
        type="checkbox"
        checked={topType.positive}
        onChange={(e)=>setTopType((prev)=>({...prev,positive:e.target.checked}))}/>
      Positive
    </label>
    <label>
      <input
        className="checkbox-label"
        type="checkbox"
        checked={topType.Negative}
        onChange={(e)=>setTopType((prev)=>({...prev,Negative:e.target.checked}))}/>
      Negative
    </label>
    </>
    }
      </div>
      <div>
        <button className="orange-btn" onClick={handleProcess}>Download File</button>
      </div>
    </div>
  );
};

export default FileUpload;
