# Выпуск нового сайта

Написано 29-12 (задание 3, пункт 17). **Ничего из этого не выполнено.** Выпуск идёт только после слов Камилы «вливай в main». Команды выполняет исполнитель по порядку; следующий шаг только после того, как прошёл предыдущий.

Ветка выпуска: `claude/wizardly-planck-z2cmkq`. На 29-12 в `main` (`dc8f932`) нет ничего, чего нет в ветке: слияние без конфликтов.

## 1. Перед выпуском

```sh
git status --short                      # пусто
git fetch origin main claude/wizardly-planck-z2cmkq
git switch claude/wizardly-planck-z2cmkq && git pull --ff-only
git log --oneline HEAD..origin/main     # пусто: в main нет новых сохранений; если есть, остановиться
npm run case:build:check                # код 0
npm run case:checks                     # на Mac: все проверки 0, вместе с Safari и каталогом 12-12
```

Камила смотрит на iPhone и на компьютере: главную, три кейса, FR и EN.

## 2. Метка старой версии

```sh
git tag -a site-avant-2027 origin/main -m "Сайт до новой главной и новых кейсов"
git push origin site-avant-2027
git ls-remote --tags origin site-avant-2027    # метка видна
```

Метку не двигают и не удаляют.

## 3. Слияние

Одно сохранение слияния (`--no-ff`), чтобы весь выпуск отменялся одной командой.

```sh
git switch main && git pull --ff-only
git merge --no-ff claude/wizardly-planck-z2cmkq -m "Новый сайт: главная, кейсы, одна система"
git push origin main
```

GitHub Pages публикует сам, обычно за несколько минут; старые страницы ещё до 10 минут могут лежать в памяти браузера.

## 4. Проверка живого сайта

```sh
S=https://kamilacomme.github.io
for u in / /en/ /cases/jane/ /cases/greenly/ /cases/motion/ /en/cases/jane/ /en/cases/greenly/ /en/cases/motion/ /robots.txt /sitemap.xml /media/social/home-fr.jpg; do echo "$(curl -s -o /dev/null -w '%{http_code}' $S$u) $u"; done   # везде 200
curl -s -o /dev/null -w '%{http_code}\n' $S/net-takoy-stranitsy       # 404
curl -s $S/ | grep -c 'content="index, follow"'                       # 1
curl -s $S/ | diff - index.html && echo "главная та же, что в ветке"
```

Руками, на телефоне и компьютере:

1. Капля живая, плашки контактов падают, видео проектов играют.
2. `/#projets`, `/#apropos`, `/#contact` приводят к своим разделам.
3. «EN» и «FR» оставляют на том же месте; «Contact» в кейсе ведёт к футеру.
4. Ссылка на сайт в мессенджере показывает новую картинку.
5. В Google Analytics, «В реальном времени», виден свой визит.

После этого в Google Search Console отправить `sitemap.xml` (делает Камила: её аккаунт).

## 5. Откат одной командой

Если что-то не так, на `main`, сразу после слияния:

```sh
git revert -m 1 --no-edit HEAD && git push origin main
```

Старый сайт возвращается через несколько минут, история не переписывается. Если после слияния были другие сохранения, вместо `HEAD` пишется номер сохранения слияния. Чтобы потом выпустить снова, отменяют саму отмену: `git revert <номер отмены>`, повторное слияние ветки старых изменений не вернёт.
