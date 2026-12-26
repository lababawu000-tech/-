
function routeOldContact(){
 if(['#brief','#project'].includes(location.hash))location.replace('contact'+location.search+location.hash)
}
routeOldContact()
addEventListener('hashchange',routeOldContact)
