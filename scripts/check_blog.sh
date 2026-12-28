#!/bin/bash
# Checks the cover images of every post, drafts included. The build fails when the cover of a published
# post is missing, but its message does not name the post.

cd "$(dirname "$0")/.." || exit 1

images=src/assets/images/blog/post
status=0

for post in src/content/blog/*.md; do
    image=$(sed -n 's/^image: *"\{0,1\}\([^"]*\)"\{0,1\} *$/\1/p' "$post" | head -n 1)
    if [ -z "$image" ] || ! compgen -G "$images/$image.*" >/dev/null; then
        echo "$post: the image \"$image\" doesn't exist"
        status=1
    fi
done

for file in "$images"/*; do
    name=$(basename "${file%.*}")
    if [ "$name" != index ] && ! grep -rqE "[\"/]${name}[\".]" src/content/blog src/pages; then
        echo "$file: no post or page uses this image"
        status=1
    fi
done

exit "$status"
