export const city = 'Скопје, Северна Македонија';
export const apartments = [
  ['residence-opatija', 'Residence Opatija', 2, 1, 110, 0, 'short', 'Дневната и трпезаријата се поврзани во отворен простор со високи прозорци и меки, природни тонови.'],
  ['family-suite-limak', 'Family Suite in Limak', 2, 2, 80, 1, 'short', 'Модерно уреден апартман со топли дрвени детали и пространа спална соба. Топлата светлина и неутралните тонови создаваат пријатен простор за престој.'],
  ['premium-managed-unit-2', 'Premium Managed Unit 2', 2, 1, 55, 2, 'long', 'Компактен апартман со светол дневен простор и одделна трпезарија.'],
  ['duplex-loft-center-skyline', 'Duplex Loft Center Skyline', 3, 2, 90, 3, 'short', 'Дуплекс со отворена кујна и скали до горното ниво.'],
  ['golden-hour-loft', 'Golden-Hour Loft', 1, 1, 50, 4, 'short', 'Големите прозорци го отвораат дневниот простор кон градот и внесуваат попладневна светлина.'],
  ['new-deluxe-city-view', 'New Deluxe City View', 2, 2, 60, 5, 'short', 'Апартман со поглед на градските светла од дневната зона.'],
  ['modern-cozy-family-home', 'Modern Cozy Family Home', 2, 1, 80, 6, 'long', 'Семеен апартман со пространа софа и светла дневна соба.'],
  ['cozy-suite', 'Cozy Suite', 2, 1, 120, 7, 'short', 'Дневна соба со топли дрвени детали и удобно катче за седење.'],
  ['diamond-garden-retreat', 'Diamond Garden Retreat', 2, 1, 80, 8, 'short', 'Мирни природни тонови и дневен простор со поглед кон зеленило.'],
  ['premium-managed-unit-3', 'Premium Managed Unit 3', 2, 1, 120, 9, 'long', 'Простран дневен простор со светли ѕидови и неутрален мебел.'],
  ['premium-managed-unit-6', 'Premium Managed Unit 6', 2, 1, 120, 0, 'long', 'Отворен распоред со поврзани дневна и трпезариска зона.'],
  ['residence-opatija-2', 'Residence Opatija Unit 2', 2, 1, 120, 2, 'long', 'Светол апартман со удобен дневен простор и издвоено место за јадење.'],
  ['residence-opatija-suite', 'Residence Opatija', 2, 1, 120, 6, 'short', 'Удобен распоред со простор за седење покрај прозорците.'],
  ['apartment-navis', 'Boutique & Design Apartment Navis', 2, 1, 120, 7, 'short', 'Бутик апартман со дрвени детали и внимателно избран мебел.'],
  ['renovated-imperial-suite', 'Renovated Imperial Suite', 2, 1, 120, 4, 'short', 'Светол дневен простор со големи прозорци и поглед кон околината.'],
  ['lux-apt-2', 'Lux Apt Unit 2', 2, 1, 120, 3, 'long', 'Отворен дневен простор со нагласени архитектонски детали.'],
  ['lux-apt-private-yard', 'Lux Apt with private yard', 2, 1, 120, 10, 'long', 'Апартман со приватен двор и светла спална соба.'],
  ['renovated-imperial-suite-2', 'Renovated Imperial Suite Unit 2', 2, 1, 120, 1, 'short', 'Спална соба во топли тонови со меко амбиентално осветлување.'],
  ['residence-deluxe-2', 'Residence Deluxe Unite 2', 2, 1, 120, 3, 'long', 'Отворена кујна што се надоврзува на дневниот простор.'],
  ['cozy-suite-5', 'Cozy Suite Unite 5', 2, 1, 80, 4, 'short', 'Дневен простор со големи стаклени површини и отворен поглед.'],
  ['residence-deluxe', 'Residence Deluxe', 3, 2, 120, 11, 'sale', 'Современ дом со надворешен простор и уредено зеленило.'],
].map(([id, name, bedrooms, bathrooms, area, tile, stay, description]) => ({
  id, name, bedrooms, bathrooms, area, tile, stay, description,
}));

export const stays = {
  short: 'Краток престој',
  long: 'Долг престој',
  sale: 'Купопродажба',
};
