/**
 * Обёртка над SearchBar темы Algolia: запоминает последний поисковый запрос
 * между открытиями окошка и переходами по разделам и показывает его
 * миниатюрой в свёрнутой кнопке поиска (вместо подписи «Поиск»/«Search»).
 *
 * Хранение - только в памяти страницы (одна переменная модуля): запрос
 * переживает закрытие/открытие окошка и клиентскую навигацию Docusaurus,
 * но забывается при перезагрузке страницы и закрытии вкладки.
 * Кнопка очистки (крестик) обнуляет память через сброс формы (reset):
 * текущий DocSearch не шлёт input с пустым значением, поэтому сброс ловится
 * отдельно, иначе observer-restore заливает очищенный запрос обратно.
 */
import React, {useEffect} from 'react';
import SearchBar from '@theme-original/SearchBar';

let savedQuery = '';
let defaultButtonText = null;

/**
 * Миниатюра прошлого запроса в свёрнутой кнопке поиска: текст пишется прямо
 * в подпись кнопки (тот же стиль, что у «Поиск»/«Search») и занимает всю
 * свободную строку между лупой и клавишами - кнопка фиксированной ширины,
 * поэтому запрос обрезается многоточием только у края строки, а не заранее.
 * Полный запрос - в подсказке title.
 * Обновление строго императивное (без setState): перерисовка React во время
 * набора затирает поле ввода (см. референс search-ui-customization).
 */
function updateButtonPreview() {
  const button = document.querySelector('.DocSearch-Button');
  const label = button && button.querySelector('.DocSearch-Button-Placeholder');
  if (!button || !label) {
    return;
  }
  if (defaultButtonText === null) {
    defaultButtonText = label.textContent;
  }
  const next = savedQuery || defaultButtonText;
  if (label.textContent !== next) {
    label.textContent = next;
  }
  if (savedQuery) {
    button.title = savedQuery;
  } else {
    button.removeAttribute('title');
  }
}

export default function SearchBarWrapper(props) {
  useEffect(() => {
    // Набранный текст запоминаем молча: без setState и перерисовок - иначе
    // React во время набора перезаписывает поле и каждую букву приходится
    // вводить дважды. Тот же слушатель обновляет миниатюру в кнопке.
    const handleInput = (event) => {
      const target = event.target;
      if (target instanceof HTMLInputElement && target.classList.contains('DocSearch-Input')) {
        savedQuery = target.value;
        updateButtonPreview();
      }
    };
    document.addEventListener('input', handleInput, true);

    // Крестик очистки в текущем DocSearch шлёт сброс формы (reset), а не
    // input с пустым значением: обнуляем память явно, иначе observer-restore
    // ниже тут же зальёт очищенный запрос обратно в поле.
    const handleReset = (event) => {
      const form = event.target;
      if (form instanceof HTMLFormElement && form.classList.contains('DocSearch-Form')) {
        savedQuery = '';
        updateButtonPreview();
      }
    };
    document.addEventListener('reset', handleReset, true);

    // При открытии окошка подставляем сохранённый текст в пустое поле
    // и подаём событие input, чтобы выдача восстановилась сразу.
    const observer = new MutationObserver(() => {
      const input = document.querySelector('.DocSearch-Input');
      if (input && !input.value && savedQuery) {
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
        setter.call(input, savedQuery);
        input.dispatchEvent(new Event('input', {bubbles: true}));
      }
      // Кнопка поиска может появиться в DOM позже - миниатюру подтягиваем.
      updateButtonPreview();
    });
    observer.observe(document.body, {childList: true, subtree: true});

    updateButtonPreview();

    return () => {
      document.removeEventListener('input', handleInput, true);
      document.removeEventListener('reset', handleReset, true);
      observer.disconnect();
    };
  }, []);

  return <SearchBar {...props} />;
}
