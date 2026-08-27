from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is not None:
        errors = response.data if isinstance(response.data, (dict, list)) else {'detail': response.data}
        message = 'Unable to process the request.'

        if isinstance(errors, dict):
            if 'detail' in errors:
                message = str(errors['detail'])
            else:
                first_key = next(iter(errors), None)
                if first_key:
                    value = errors[first_key]
                    first_value = value[0] if isinstance(value, list) and value else value
                    message = f"{first_key}: {first_value}" if first_key != 'non_field_errors' else str(first_value)

        response.data = {
            'success': False,
            'message': message,
            'errors': errors,
        }
        return response

    return Response(
        {
            'success': False,
            'message': 'Something went wrong. Please try again.',
            'errors': {},
        },
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )
