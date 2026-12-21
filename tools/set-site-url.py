#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""온꿈 스페이스 3종 세트 배포 주소 일괄 교체 스크립트.

배포 경로(예: https://onkumspace.github.io 또는 https://onkumspace.pages.dev)가
확정되면 아래처럼 한 번만 실행하면 됩니다.

    python3 work/onkum-hub/tools/set-site-url.py https://onkumspace.pages.dev

교체 대상: *.html(canonical·og·JSON-LD·QR 다이얼로그 링크), card/onkum-space.vcf,
robots.txt, sitemap.xml, llms.txt, assets/img/qr-hub.svg(QR 재생성), site.config.
"""
import os, re, sys, glob
import segno

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = os.path.join(ROOT, "site.config")


def read_old():
    for line in open(CFG, encoding="utf-8"):
        if line.startswith("SITE_URL="):
            return line.strip().split("=", 1)[1].rstrip("/")
    raise SystemExit("site.config 에 SITE_URL 이 없습니다.")


def main():
    if len(sys.argv) != 2 or not sys.argv[1].startswith("https://"):
        raise SystemExit("사용법: python3 set-site-url.py https://새주소  (https만)")
    new = sys.argv[1].rstrip("/")
    old = read_old()
    if new == old:
        print("이미 같은 주소입니다:", old)
        return
    exts = ("*.html", "hub/*.html", "card/*.html", "home/*.html", "home/*.vcf", "*.txt", "*.xml", "card/*.vcf")
    changed = []
    for pat in exts:
        for path in glob.glob(os.path.join(ROOT, pat)):
            s = open(path, encoding="utf-8").read()
            if old in s:
                open(path, "w", encoding="utf-8").write(s.replace(old, new))
                changed.append(os.path.relpath(path, ROOT))
    # QR 재생성 (링크 허브 주소)
    hub = new + "/hub/"
    qr = segno.make(hub, error="m")
    qr.save(os.path.join(ROOT, "assets/img/qr-hub.svg"), dark="#0b1b36", light=None, scale=10, border=1, xmldecl=False, nl=False)
    open(CFG, "w", encoding="utf-8").write("SITE_URL=" + new + "\n")
    print("교체 완료:", old, "->", new)
    print("수정 파일:", ", ".join(changed))
    print("QR 재생성:", hub)


if __name__ == "__main__":
    main()
