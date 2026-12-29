const translations=lang==='es'?[
 ['¡Buenos días!', ['Un café con leche, por favor.','¿Tienen leche de avena?','Para llevar, por favor.','¿Cuánto es?','¿Puedo pagar con tarjeta?'],
 ['¿Qué desea tomar?','¿Tiene alguna pregunta sobre la leche?','¿Para tomar aquí o para llevar?','¿Algo más?','Son cuatro euros. ¿Cómo quiere pagar?'],'Zamień „un café con leche” na „un té” i złóż zamówienie.'],
 ['¡Bienvenido al hotel!', ['Tengo una reserva.','¿Está incluido el desayuno?','¿Dónde está el ascensor?','¿A qué hora hay que dejar la habitación?','¿Puedo dejar aquí mi bolsa?'],
 ['¿En qué puedo ayudarle?','Aquí tiene la llave. ¿Alguna pregunta?','Su habitación está en la tercera planta. ¿Qué busca?','¿Qué quiere saber sobre la salida?','¿Qué quiere hacer con su equipaje?'],'Zapytaj o recepcję. Zamień „el ascensor” na „la recepción”.'],
 ['¡Hola!', ['Busco la estación.','¿Está lejos?','¿Puedo ir andando?','¿Qué autobús debo tomar?','¿Dónde debo bajar?'],
 ['¿Qué busca?','Está al lado del parque. ¿Alguna pregunta?','Está a dos kilómetros. ¿Cómo quiere ir?','Es más rápido en autobús. ¿Qué necesita saber?','Tome el doce. ¿Alguna pregunta sobre la parada?'],'Po „debo” użyj bezokolicznika. Zapytaj, gdzie poczekać, używając „esperar”.']
]:[
 ['Доброе утро!', ['Латте, пожалуйста.','У вас есть овсяное молоко?','С собой, пожалуйста.','Сколько с меня?','Можно заплатить картой?'],
 ['Что будете пить?','Есть вопросы насчёт молока?','Здесь или с собой?','Что-нибудь ещё?','С вас триста рублей. Как будете платить?'],'Zamień „латте” na „чай” i złóż zamówienie.'],
 ['Добро пожаловать!', ['У меня есть бронь.','Завтрак входит в стоимость?','Где лифт?','Во сколько выезд?','Можно оставить здесь сумку?'],
 ['Чем могу помочь?','Вот ваш ключ. Есть вопросы?','Ваш номер на третьем этаже. Что вы ищете?','Что вы хотите узнать о выезде?','Что вы хотите сделать с багажом?'],'Zapytaj o recepcję. Zamień „лифт” na „стойка регистрации”.'],
 ['Здравствуйте!', ['Я ищу станцию.','Это далеко?','Можно дойти пешком?','На каком автобусе мне ехать?','Где мне выйти?'],
 ['Что вы ищете?','Она рядом с парком. Есть вопросы?','Два километра. Как вы хотите добраться?','На автобусе быстрее. Что вы хотите узнать?','Садитесь на двенадцатый. Есть вопросы об остановке?'],'Po „можно” użyj bezokolicznika. Zapytaj, czy można poczekać, używając „подождать”.']
]
for(const [i,[intro,answers,questions,tipText]] of translations.entries()){
 const pairs=lessons[i][2].map(([pl],j)=>[pl,answers[j]])
 if(lang==='es'&&!i)pairs[0][0]='Poproszę kawę z mlekiem.'
 lessons[i]=[lessons[i][0],intro,pairs,questions,tipText]
}
const sounds=lang==='es'?['pero','perro','caro','carro']:['лук','люк','угол','уголь']
