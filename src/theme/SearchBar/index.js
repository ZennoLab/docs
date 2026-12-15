/**
 * Обёртка над SearchBar темы Algolia: запоминает последний поисковый запрос
 * между открытиями окошка и переходами по разделам.
 *
 * Хранение - только в памяти страницы (одна переменная модуля): запрос
 * переживает закрытие/открытие окошка и клиентскую навигацию Docusaurus,
 * но забывается при перезагрузке страницы и закрытии вкладки.
 * Кнопка очистки (крестик) обнуляет память - событие input с пустым значением
 * проходит через тот же слушатель.
 */
import React, {useEffect} from 'react';
import SearchBar from '@theme-original/SearchBar';

let savedQuery = '';

export default function SearchBarWrapper(props) {
  useEffect(() => {
    // Набранный текст запоминаем молча: без setState и перерисовок - иначе
    // React во время набора перезаписывает поле и каждую букву приходится
    // вводить дважды.
    const handleInput = (event) => {
      const target = event.target;
      if (target instanceof HTMLInputElement && target.classList.contains('DocSearch-Input')) {
        savedQuery = target.value;
      }
    };
    document.addEventListener('input', handleInput, true);

    // При открытии окошка подставляем сохранённый текст в пустое поле
    // и подаём событие input, чтобы выдача восстановилась сразу.
    const observer = new MutationObserver(() => {
      const input = document.querySelector('.DocSearch-Input');
      if (input && !input.value && savedQuery) {
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
        setter.call(input, savedQuery);
        input.dispatchEvent(new Event('input', {bubbles: true}));
      }
    });
    observer.observe(document.body, {childList: true, subtree: true});

    return () => {
      document.removeEventListener('input', handleInput, true);
      observer.disconnect();
    };
  }, []);

  return <SearchBar {...props} />;
}
