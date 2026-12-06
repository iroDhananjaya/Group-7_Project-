const menuBtn = document.getElementById('menuBtn');
const closeMenuBtn = document.getElementById('closeMenuBtn');
const menuSectionContainer = document.getElementById('menuSectionContainer');


menuBtn.addEventListener('click', () => {
    menuSectionContainer.style.display = 'block';
});

closeMenuBtn.addEventListener('click', () => {
    menuSectionContainer.style.display = 'none';
});