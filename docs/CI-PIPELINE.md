# CI pipeline

Feature branches are validated on pull requests, not every push. Develop/main retain post-merge checks. Regression runs on every invocation; browser matrix skips only nonempty docs-only diffs under docs/ with Markdown paths. Unknown scope runs full checks. Packaging on develop/main requires successful regression and browser jobs; manual dispatch runs full checks. No stable release publication. Existing branch protection check names must be reconciled before merging; never remove a required gate without an equivalent replacement.
