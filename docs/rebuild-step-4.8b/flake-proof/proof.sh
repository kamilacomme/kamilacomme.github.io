#!/bin/bash
# step 4.8b proof: 5 runs each, one at a time; LATE = scroll events reach the page 300 ms late (harness), - = no delay
cd /home/user/kamilacomme.github.io
S=/tmp/claude-0/s/198364454754/scratchpad; OUT=docs/rebuild-step-4.8b/flake-proof
echo "check,code,late_ms,run,exit,result" > $OUT/runs.csv
n=0; total=30
for set in "old keyboard 300" "new keyboard 300" "old chrome 300" "new chrome 300" "new keyboard -1" "new chrome -1" ; do
  read code chk late <<< "$set"
  if [ $code = old ]; then f=$S/old/$chk-check.mjs; else f=next/tools/$chk-check.mjs; fi
  for i in 1 2 3 4 5; do
    n=$((n+1)); log=$OUT/$code-$chk-late$late-run$i.log
    LATE_MS=$late timeout 240 node --import $S/late-scroll-hook.mjs $f > $log 2>&1; e=$?
    r=$(grep -E "passed, [0-9]+ failed|deadline" $log | tail -1)
    echo "$chk,$code,$late,$i,$e,$r" >> $OUT/runs.csv
    echo "done $n of $total: $code $chk late $late run $i exit $e ($r)"
  done
done
