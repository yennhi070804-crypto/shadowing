#!/bin/sh
# Chạy trước mỗi lần đăng: đổi số phiên bản của CSS và JS, để trình duyệt không ghép trang mới với file cũ
v=${1:-$(date +%y%m%d%H%M)}
sed -i -E "s#((href|src)=\"[a-z]+\.(css|js))(\?v=[0-9]+)?\"#\1?v=$v\"#g" *.html
sed -i -E "s#(from '\./[a-z]+\.js)(\?v=[0-9]+)?'#\1?v=$v'#g" *.js
echo "$v" > version.txt
