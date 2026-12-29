/**
 * Docker image tag for the copy-paste quickstart command on the homepage and
 * the docs home. When 12.1.0 is released, change this one line to "v12.1.0".
 */
export const TERMINUSDB_DOCKER_TAG = 'v12.1.0-rc9'

export const TERMINUSDB_DOCKER_RUN = `docker run -it -p 6363:6363 terminusdb/terminusdb-server:${TERMINUSDB_DOCKER_TAG}`
