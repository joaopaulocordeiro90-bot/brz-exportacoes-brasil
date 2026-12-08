
(function(){
  const corn=document.querySelector('.corn-entry-card');
  const soy=document.querySelector('.newscard[data-go="scr-exp"]');
  if(corn&&soy&&soy.style.backgroundImage)corn.style.backgroundImage=soy.style.backgroundImage;
})();
