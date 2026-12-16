cat > monitor.sh <<'EOF'
#!/bin/bash
PID=$(pgrep -f "node server.js" | head -n1)
[ -z "$PID" ] && { echo "server.js not running"; exit 1; }
echo "=== PID $PID ==="
echo "RSS (KB)      : $(ps -o rss= -p $PID | tr -d ' ')"
echo "Open FDs      : $(ls /proc/$PID/fd 2>/dev/null | wc -l)"
echo "Sockets :8443"
ss -tanp 2>/dev/null | grep ':8443' | awk '{print "  "$1}' | sort | uniq -c
EOF
chmod +x monitor.sh
