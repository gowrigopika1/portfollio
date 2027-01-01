
const data=portfolioData;
let projectsData=data.projects||[];

function byId(id){
return document.getElementById(id);
}

function setText(id,value){
const element=byId(id);
if(element)element.textContent=value??"";
}

function safeUrl(value){
if(!value)return "";
try{
const url=new URL(value,window.location.href);
if(url.protocol==="https:"||url.protocol==="http:")return url.href;
}catch(error){
return "";
}
return "";
}

function createExternalLink(label,url){
const safe=safeUrl(url);
if(!safe)return null;
const link=document.createElement("a");
link.href=safe;
link.textContent=label;
link.target="_blank";
link.rel="noopener noreferrer";
return link;
}

function showEmpty(container,message){
const text=document.createElement("p");
text.className="empty";
text.textContent=message;
container.append(text);
}

function renderProfile(){
const profile=data.profile;

setText("profileName",profile.name);
setText("profileTitle",profile.title);
setText("profileIntro",profile.intro);
setText("profileTagline",profile.tagline);
setText("aboutText",profile.about);
setText("footerName",profile.name);
setText("year",new Date().getFullYear());

document.title=(profile.name||"My")+" | Portfolio";

const avatar=byId("profileAvatar");

if(avatar){
avatar.replaceChildren();

if(profile.photo){
const img=document.createElement("img");
img.src=profile.photo;
img.alt=profile.name||"Profile photo";
img.className="profile-image";

img.onerror=function(){
avatar.replaceChildren();
avatar.textContent=profile.initials||"";
};

avatar.append(img);
}else{
avatar.textContent=profile.initials||"";
}
}

const resumeButton=byId("resumeBtn");

if(resumeButton){
const resume=safeUrl(profile.resume);
resumeButton.hidden=!resume;

if(resume){
resumeButton.href=resume;
resumeButton.target="_blank";
resumeButton.rel="noopener noreferrer";
}
}

renderContact();
}

async function loadProfileFromDB(){
try{
const response=await fetch("http://127.0.0.1:5000/api/profile");

if(!response.ok)throw new Error("Unable to load profile");

const profile=await response.json();

if(profile&&profile.name){
Object.assign(data.profile,profile);
renderProfile();
console.log("Profile loaded successfully from MongoDB");
}
}catch(error){
console.error("MongoDB profile loading error:",error);
}
}

function renderEducation(){
const container=byId("educationList");
if(!container)return;

container.replaceChildren();

if(!data.education||data.education.length===0){
showEmpty(container,"Education details will be added soon.");
return;
}

data.education.forEach(function(item){
const card=document.createElement("article");
card.className="education-card";

const degree=document.createElement("h3");
degree.textContent=item.degree||"";

const institution=document.createElement("p");
institution.textContent=item.institution||"";

const period=document.createElement("p");
period.className="period";
period.textContent=item.period||"";

const description=document.createElement("p");
description.textContent=item.description||"";

card.append(degree,institution,period,description);
container.append(card);
});
}

async function loadEducation(){
try{
const response=await fetch("http://127.0.0.1:5000/api/education");

if(!response.ok)throw new Error("Unable to load education");

const education=await response.json();

if(Array.isArray(education)){
data.education=education;
renderEducation();
}
}catch(error){
console.error("Education loading error:",error);
}
}

function renderSkills(){
const container=byId("skillList");
if(!container)return;

container.replaceChildren();

if(!data.skills||data.skills.length===0){
showEmpty(container,"Skills will be added soon.");
return;
}

data.skills.forEach(function(skill){
const card=document.createElement("article");
card.className="skill-card";

const name=document.createElement("h3");
name.textContent=skill.name||"";

const category=document.createElement("p");
category.textContent=skill.category||"";

card.append(name,category);
container.append(card);
});
}

async function loadSkills(){
try{
const response=await fetch("http://127.0.0.1:5000/api/skills");

if(!response.ok)throw new Error("Unable to load skills");

const skills=await response.json();

if(Array.isArray(skills)){
data.skills=skills;
renderSkills();
updateCounts();
}
}catch(error){
console.error("Skills loading error:",error);
}
}

function renderProjects(search=""){
const container=byId("projectList");
if(!container)return;

container.replaceChildren();

const keyword=search.trim().toLowerCase();

const filtered=projectsData.filter(function(project){
const searchable=[
project.title||"",
project.category||"",
project.description||"",
...(project.technology||[])
].join(" ").toLowerCase();

return searchable.includes(keyword);
});

if(filtered.length===0){
showEmpty(container,"No matching projects found.");
return;
}

filtered.forEach(function(project,index){
const card=document.createElement("article");
card.className="project-card";

const number=document.createElement("div");
number.className="project-number";
number.textContent=String(index+1).padStart(2,"0");

const category=document.createElement("p");
category.textContent=project.category||"";

const title=document.createElement("h3");
title.textContent=project.title||"";

const description=document.createElement("p");
description.textContent=project.description||"";

const technologies=document.createElement("div");
technologies.className="tech-list";

(project.technology||[]).forEach(function(tech){
const badge=document.createElement("span");
badge.textContent=tech;
technologies.append(badge);
});

const links=document.createElement("div");
links.className="project-links";

const github=createExternalLink("Source Code ↗",project.github);
const demo=createExternalLink("Live Demo ↗",project.demo);

if(github)links.append(github);
if(demo)links.append(demo);

card.append(number,category,title,description,technologies);

if(links.children.length>0){
card.append(links);
}

container.append(card);
});
}

async function loadProjects(){
try{
const response=await fetch("http://127.0.0.1:5000/api/projects");

if(!response.ok)throw new Error("Unable to load projects");

const projects=await response.json();

if(Array.isArray(projects)){
projectsData=projects;

const search=byId("projectSearch");

renderProjects(search?search.value:"");
updateCounts();

console.log("Projects loaded successfully from MongoDB:",projects);
}
}catch(error){
console.error("MongoDB project loading error:",error);

const search=byId("projectSearch");
renderProjects(search?search.value:"");
}
}

function renderCertificates(){
const container=byId("certificateList");
if(!container)return;

container.replaceChildren();

if(!data.certificates||data.certificates.length===0){
showEmpty(container,"Certificates will be added as I complete courses.");
return;
}

data.certificates.forEach(function(item){
const card=document.createElement("article");
card.className="certificate-card";

const title=document.createElement("h3");
title.textContent=item.title||"";

const issuer=document.createElement("p");
issuer.textContent=item.issuer||"";

const link=createExternalLink("View Certificate ↗",item.file);

card.append(title,issuer);

if(link)card.append(link);

container.append(card);
});
}

async function loadCertificates(){
try{
const response=await fetch("http://127.0.0.1:5000/api/certificates");

if(!response.ok)throw new Error("Unable to load certificates");

const certificates=await response.json();

if(Array.isArray(certificates)){
data.certificates=certificates;
renderCertificates();
updateCounts();
console.log("Certificates loaded successfully from MongoDB");
}
}catch(error){
console.error("Certificates loading error:",error);
}
}

function renderAchievements(){
const container=byId("achievementList");
if(!container)return;

container.replaceChildren();

if(!data.achievements||data.achievements.length===0){
showEmpty(container,"Achievements will be added soon.");
return;
}

data.achievements.forEach(function(item){
const card=document.createElement("article");
card.className="certificate-card";

const title=document.createElement("h3");
title.textContent=item.title||"";

const description=document.createElement("p");
description.textContent=item.description||"";

card.append(title,description);
container.append(card);
});
}

async function loadAchievements(){
try{
const response=await fetch("http://127.0.0.1:5000/api/achievements");

if(!response.ok)throw new Error("Unable to load achievements");

const achievements=await response.json();

if(Array.isArray(achievements)){
data.achievements=achievements;
renderAchievements();
updateCounts();
console.log("Achievements loaded successfully from MongoDB");
}
}catch(error){
console.error("Achievements loading error:",error);
}
}

function renderContact(){
const profile=data.profile;
const container=byId("socialLinks");

if(!container)return;

container.replaceChildren();

const details=[
["GitHub ↗",profile.github],
["LinkedIn ↗",profile.linkedin]
];

details.forEach(function(item){
const link=createExternalLink(item[0],item[1]);
if(link)container.append(link);
});

if(profile.email){
const email=document.createElement("a");
email.href="mailto:"+profile.email;
email.textContent="Email Me";
container.append(email);
}

setText("contactText","Interested in technology, projects or collaboration? Connect with me through the links below.");

if(container.children.length===0){
showEmpty(container,"Professional contact links will be added soon.");
}
}

function setupContactForm(){
const form=byId("contactForm");
if(!form)return;

form.addEventListener("submit",async function(event){
event.preventDefault();

const name=form.querySelector('[name="name"]')?.value.trim();
const email=form.querySelector('[name="email"]')?.value.trim();
const message=form.querySelector('[name="message"]')?.value.trim();

if(!name||!email||!message){
alert("Please fill all fields.");
return;
}

try{
const response=await fetch("http://127.0.0.1:5000/api/contact",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({name,email,message})
});

const result=await response.json();

if(!response.ok){
throw new Error(result.message||"Unable to send message.");
}

alert("Message sent successfully!");
form.reset();

}catch(error){
alert("Unable to send message. Please try again.");
console.error(error);
}
});
}

function updateCounts(){
setText("skillCount",data.skills?.length||0);
setText("projectCount",projectsData.length);
setText("certificateCount",data.certificates?.length||0);
setText("achievementCount",data.achievements?.length||0);
}

function setupTheme(){
const button=byId("themeBtn");
if(!button)return;

function updateButton(){
const light=document.body.classList.contains("light");

button.textContent=light?"☾":"☀";

button.setAttribute("aria-label",light?"Switch to dark mode":"Switch to light mode");
}

try{
if(localStorage.getItem("portfolio-theme")==="light"){
document.body.classList.add("light");
}
}catch(error){
console.error("Theme storage unavailable:",error);
}

updateButton();

button.addEventListener("click",function(){
document.body.classList.toggle("light");

const theme=document.body.classList.contains("light")?"light":"dark";

try{
localStorage.setItem("portfolio-theme",theme);
}catch(error){
console.error(error);
}

updateButton();
});
}

function setupMenu(){
const button=byId("menuBtn");
const menu=byId("navLinks");

if(!button||!menu)return;

button.addEventListener("click",function(){
const open=menu.classList.toggle("open");

button.setAttribute("aria-expanded",String(open));
button.textContent=open?"✕":"☰";
});

menu.querySelectorAll("a").forEach(function(link){
link.addEventListener("click",function(){
menu.classList.remove("open");
button.setAttribute("aria-expanded","false");
button.textContent="☰";
});
});
}

function setupSearch(){
const search=byId("projectSearch");
if(!search)return;

search.addEventListener("input",function(event){
renderProjects(event.target.value);
});
}

function init(){
renderProfile();
renderEducation();
renderSkills();
renderProjects();
renderCertificates();
renderAchievements();
renderContact();

setupContactForm();
updateCounts();
setupTheme();
setupMenu();
setupSearch();

loadProfileFromDB();
loadProjects();
loadEducation();
loadSkills();
loadCertificates();
loadAchievements();
}

if(document.readyState==="loading"){
document.addEventListener("DOMContentLoaded",init);
}else{
init();
}
