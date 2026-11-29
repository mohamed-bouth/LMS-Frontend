function errorHandling(errorResponse) {
  const response = errorResponse?.response;
  
  if (!response) {
    throw errorResponse;
  }

  const status = response.status;
  let message;

  if (status === 400) {
    message = response.data?.message || "Invalid data!";
  } else if (status === 401) {
    message = "Unauthorized. Please check your login or session.";
  } else if (status === 403) {
    message = "You do not have permission to do that.";
  } else if (status === 404) {
    message = "The requested resource was not found.";
  } else {
    message = response.data?.message || "Something went wrong.";
  }

  const error = new Error(message);
  error.status = status;
  throw error;
}

export default errorHandling