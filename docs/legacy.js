
function routeOldContact(){
 if(['#brief','#project'].includes(location.hash))location.replace('contact.html'+location.search+location.hash)
}
routeOldContact()
addEventListener('hashchange',routeOldContact)
