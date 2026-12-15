/**
 * Обёртка над SearchBar темы Algolia: запоминает последний поисковый запрос
 * между открытиями окошка и переходами по разделам.
 *
 * Хранение - только в памяти страницы (одна переменная модуля): запрос
 * переживает закрытие/открытие окошка и клиентскую навигацию Docusaurus,
 * но забывается при перезагрузке страницы и закрытии вкладки.
 * Кнопка очистки (крестик) в поле поиска работает штатно и обнуляет память -
 * событие input с пустым значением проходит через тот же слушатель.
 */
import React, {useEffect, useState} from 'react';
import SearchBar from '@theme-original/SearchBar';

let savedQuery = '';

export default function SearchBarWrapper(props) {
  const [query, setQuery] = useState(savedQuery);

  useEffect(() => {
    const handleInput = (event) => {
      const target = event.target;
      if (target instanceof HTMLInputElement && target.classList.contains('DocSearch-Input')) {
        savedQuery = target.value;
        setQuery(target.value);
      }
    };
    document.addEventListener('input', handleInput, true);
    return () => document.removeEventListener('input', handleInput, true);
  }, []);

  // Проп initialQuery перекрывает внутреннее состояние модалки (разворачивается
  // после него), поэтому при каждом открытии поле стартует с сохранённого текста
  // и сразу показывает выдачу по нему.
  return <SearchBar {...props} initialQuery={query || undefined} />;
}
