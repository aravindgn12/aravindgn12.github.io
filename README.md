# Aravind Nurandayyanmath

[Visit my portfolio](https://aravindgn12.github.io/) · [LinkedIn](https://www.linkedin.com/in/aravind-nurandayyanmath) · [GitHub](https://github.com/aravindgn12)

![Portfolio cover](social.png)

## Interactive projects

- [Payroll approval simulator](https://aravindgn12.github.io/#demo-payroll) · Test the INR approval thresholds using fictional reviewers.
- [Book catalog](https://aravindgn12.github.io/#demo-catalog) · Search fictional records by author, title, publisher or date.
- [Model walkthroughs](https://aravindgn12.github.io/#demo-ml) · Step through a Transformer’s causal mask and an EfficientNetB3 classifier.

The demos run in the browser. They use no real payments, patient records or inference services.

## Run locally

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000/). No build step or API credentials are required.

## Verify changes

Install Google Chrome or Chromium and Python 3.11 or later. On Linux or macOS with Chrome or Chromium on your PATH, run the following commands.

```bash
python3 -m venv ../portfolio-env
../portfolio-env/bin/pip install playwright==1.55.0
../portfolio-env/bin/python tests/portfolio.py
```

The browser suite runs on pull requests and checks navigation, experience details, the payroll diagram, project demos, direct links, the résumé download, theme controls and reduced motion behavior at three viewport widths.

## Hosting and assets

GitHub Pages serves the repository root on `main`. The interactive SVG architecture diagram, styles and scripts are served locally. The `fonts` directory contains the licenses for Space Grotesk and Manrope.
