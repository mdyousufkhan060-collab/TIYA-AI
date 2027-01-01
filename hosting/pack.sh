#!/bin/bash
# Makes the branch "hostinger-test" (a finished copy of the website without the APKs and the editor music) and pushes it. Touches neither main nor the working files.
set -e
cd "$(dirname "$0")/.."; R=$PWD; T=$(mktemp -d /home/claude/hosttest.XXXX)
mkdir -p $T/public/demos
python3 hosting/links.py "$R/dist" "$T/dist" # hard links: no extra disk space
cp -r api middleware.js hosting $T/; cp public/demos/store.html $T/public/demos/; cp vercel.json $T/vercel.json.live
echo '{"git":{"deploymentEnabled":false}}' > $T/vercel.json
cat > $T/package.json <<'J'
{"name":"rose-hosting-trial","private":true,"type":"module","engines":{"node":">=20"},"scripts":{"build":"node -e \"console.log('ready')\"","start":"node server.js"},"dependencies":{"compression":"1.7.5","path-to-regexp":"6.3.0","qrcode":"1.5.4","sirv":"3.0.0"}}
J
echo "import './hosting/server.mjs';" > $T/server.js
echo node_modules > $T/.gitignore
if [ "$1" = push ]; then
  # the package goes up as one zip on its own branch: Hostinger takes it from there (their builder reads an archive)
  Z=$T.zip; python3 -c "import shutil,sys; shutil.make_archive(sys.argv[1],'zip',sys.argv[2])" "$T" "$T"; ls -la $Z
  W=$T.up; mkdir $W; mv $Z $W/app.zip; cp $T/vercel.json $W/
  export GIT_DIR=$R/.git GIT_WORK_TREE=$W GIT_INDEX_FILE=$T.idx
  (cd $W && git add -A && C=$(git commit-tree $(git write-tree) -m "Hostinger trial $(date +%F\ %H:%M)") && git push -f origin $C:refs/heads/hostinger-test)
  unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE; rm -f $T.idx $W/app.zip $W/vercel.json; rmdir $W
fi
echo $T
