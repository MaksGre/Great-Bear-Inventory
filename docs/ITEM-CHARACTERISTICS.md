# Расширенные характеристики предметов / Item characteristics

Каталог: src/data/catalog.json. Экземпляры: src/data/inventory.json.
Не менять ID, иконки, существующие запасы и поля. Новые поля необязательны. Неизвестное поле пропускается; ноль означает подтверждённый ноль. Не переносить показатели изношенного экземпляра в базовые.

## Каталог
Добавлять поля к существующей записи по itemId (id каталога). Примеры ниже условные, не игровые данные.
```json
{"description":{"ru":"Описание","en":"Description"},"characteristics":{"clothing":{"slot":"torso","layer":"outer","warmthC":3,"windproofC":2,"waterproofPct":40,"protectionPct":5,"sprintPenaltyPct":10}}}
```
slot: head, torso, legs, hands, feet, accessory. layer: inner, outer, either, single. Температурные бонусы в °C, проценты 0–100; штраф бега положительная величина. mass — существующая масса единицы в кг, verified — существующая отметка подтверждения массы. Базовые показатели одежды при 100%, сухая.
```json
{"characteristics":{"food":{"massMode":"variable","caloriesPerKg":1000}}}
```
Для fixed: caloriesPerUnit; для variable: caloriesPerKg. hydrationPctPerUnit / hydrationPctPerKg — изменение шкалы жажды в процентных пунктах, плюс утоление, минус усиление; только при подтверждённых единицах. Старое calories сохраняется как резервное значение на единицу.
```json
{"characteristics":{"fuel":{"burnMinutes":60,"heatC":2,"ignitionBonusPct":5}}}
```
weapon: capacity, ammoItemId; equipment: warmthC, capacityKg, fuelCapacityL, fuelUseLPerHour; material: cureDays; extra: массив объектов {label:{ru,en},value:{ru,en}}. Не добавлять произвольные поля без согласования.
## Экземпляр
```json
{"itemId":"existing-id","quantity":1,"massKg":0.65,"condition":75,"observedCharacteristics":{"calories":650,"hydrationPct":-5}}
```
calories и hydrationPct относятся ко всей записи, не к единице. Для одежды observedCharacteristics.clothing содержит те же числовые поля, плюс wetnessPct, frozenPct. Хранить только наблюдаемые значения. Не копировать наблюдения из docs/item-screenshot-reference.json в текущие запасы без идентификации конкретного экземпляра.
## Расчёты
Тепло и ветрозащита сухой одежды: базовый показатель × состояние / 100. Источник: https://thelongdark.fandom.com/wiki/Clothing. Остальные параметры не рассчитываются до подтверждения правил; мокрая/замёрзшая одежда и суммарный эффект экипировки не моделируются. Калории порции: масса × ккал/кг либо количество × ккал/ед.; наблюдаемое значение приоритетно.
## Порядок работы чата инвентаризации
Сопоставить ID, отдельно предложить изменения каталога и наблюдений, указать источник и состояние, согласовать неоднозначности. Не считать пример JSON реальными данными. Проверить npm test и npm run build перед публикацией.
