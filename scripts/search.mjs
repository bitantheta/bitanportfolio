import { projects, projectPath } from '../src/projects.js'

const origin = 'https://bitan.tech'
const home = origin + '/'
const name = 'Bitan Mukherjee'
const author = { '@id': home + '#bitan' }
const website = { '@id': home + '#website' }
const doi = 'https://doi.org/10.3390/e28010009'
const person = {
  ...author, '@type':'Person', name, url:home, image:origin+'/assets/bitan-portrait.webp',
  description:'Chemical engineering student at Jadavpur University in Kolkata, India.',
  affiliation:{'@type':'CollegeOrUniversity',name:'Jadavpur University'},
  sameAs:['https://www.linkedin.com/in/bitanmukherjee/','https://github.com/Glitched404'],
  knowsAbout:['Chemical engineering','Process modelling','Computational fluid dynamics','Physics-informed neural networks','Hydrogen production']
}
const paper = {
  '@type':'ScholarlyArticle', '@id':doi, url:'https://www.mdpi.com/1099-4300/28/1/9',
  headline:'A Physics-Informed Neural Network (PINN) Approach to Over-Equilibrium Dynamics in Conservatively Perturbed Linear Equilibrium Systems',
  author:['Abhishek Dutta',name,'Sk Aftab Hosen','Meltem Turan','Denis Constales','Gregory Yablonsky'].map(n => n === name ? author : {'@type':'Person',name:n}),
  isAccessibleForFree:true, isPartOf:{'@type':'Periodical',name:'Entropy'}
}

export function searchGraph(project) {
  const url = project ? origin + projectPath(project[0]) : home
  const page = {
    '@type': project ? 'WebPage' : 'ProfilePage', '@id':url+'#page', url,
    name:project ? project[1]+' | '+name : name+' | Engineering & AI',
    isPartOf:website, inLanguage:'en', author,
    mainEntity:project ? {'@type':'CreativeWork',name:project[1],description:project[2],url,author} : author
  }
  const graph = [person, {...website,'@type':'WebSite',name,url:home,publisher:author},page]
  if (!project) {
    page.mentions = [{'@id':doi},...projects.map(([id,title])=>({
      '@type':'CreativeWork',name:title,url:origin+projectPath(id),author
    }))]
    graph.push(paper)
  }
  return JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')
}
