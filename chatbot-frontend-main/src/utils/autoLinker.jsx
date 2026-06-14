import Autolinker from 'autolinker';
import Markdown from "react-markdown";
export const autoLinkMd = (input) => {

  const linkedContent = Autolinker.link(input, {
    urls: true,
    email: true,
    phone: true,
    mention: false,
    hashtag: false,
    stripPrefix: false,
    replaceFn: function(match) {
      // switch (match.getType()) {
      //   case 'url':
      //     return `[${match.getAnchorText()}](${match.getAnchorHref()})`;
      //   case 'email':
      //     return `[${match.getEmail()}](mailto:${match.getEmail()})`;
      //   case 'phone':
      //     console.log('Matched phone number:', match.getPhoneNumber());
      //     return `[${match.getPhoneNumber()}](tel:${match.getPhoneNumber()})`;
      //   case 'number':
      //     console.log('Matched number:', match.getAnchorText());
      //     return `[${match.getAnchorText()}](tel:${match.getAnchorText()})`;
      //   default:
      //     return match.getAnchorText();
      // }
      switch (match.getType()) {
        case 'url':
          return `<a href="${match.getAnchorHref()}" target="_blank">${match.getAnchorText()}</a>`;
        case 'email':
          return `<a href="mailto:${match.getEmail()}">${match.getEmail()}</a>`;
        case 'phone':
          console.log('Matched phone number:', match.getPhoneNumber());
          return `<a href="tel:${match.getPhoneNumber()}">${match.getPhoneNumber()}</a>`;
        case 'number':
          const number = match.getAnchorText();
          console.log('Matched Number :', match.getAnchorText());
          // Regex to check if the number is between 10 to 14 digits
          if (/^\d{10,14}$/.test(number)) {
            console.log('Matched number:', number);
            return `<a href="tel:${number}">${number}</a>`;
          }
          return number; // Return the number as is if it doesn't match the criteria
          //return `<a href="tel:${match.getAnchorText()}">${match.getAnchorText()}</a>`;
        default:
          return match.getAnchorText();
      }
    }
  })

  return linkedContent;
};
